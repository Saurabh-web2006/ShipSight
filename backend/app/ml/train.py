"""
===============================================================================
SMART LOGISTICS CONTROL TOWER — AI DELAY RISK PREDICTION MODEL (scikit-learn)
===============================================================================

MODEL OVERVIEW:
---------------
Predicts shipment delay risk level: Low (0), Medium (1), or High (2).
Algorithm: RandomForestClassifier (Ensemble of 100 Decision Trees)

Input Features:
  1. distance_km                 : Total route distance in kilometers.
  2. avg_transit_hours           : Expected transit duration under normal conditions.
  3. vehicle_load_pct            : Vehicle load capacity utilization (0.0 to 1.2; >1.0 = overloaded).
  4. simulated_traffic_factor    : Congestion multiplier (1.0 = normal clear, 2.0 = severe gridlock).
  5. simulated_weather_factor    : Weather severity index (1.0 = clear, 2.0 = heavy storm/blizzard).
  6. warehouse_processing_hours  : Hub handling dwell time in hours.
  7. carrier_on_time_rate        : Historical carrier reliability score (0.50 to 0.99).

Random Forest was chosen for its ability to capture non-linear feature interactions
(e.g., weather x traffic compounding), robustness to outliers via bagging, and
native support for feature importance scores enabling explainable AI (XAI).
===============================================================================
"""

import os
import sys
import numpy as np
import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import RandomForestClassifier
from sklearn.metrics import classification_report, accuracy_score
import joblib

def generate_synthetic_training_data(n_samples=2500, random_seed=42):
    """
    Generates a realistic supply-chain dataset for model training based on
    physical logistics domain rules.
    """
    np.random.seed(random_seed)

    # 1. Feature Engineering: Sampling realistic supply-chain parameters
    distance_km = np.random.uniform(100, 3000, n_samples)
    avg_transit_hours = distance_km / np.random.uniform(50, 75, n_samples)
    vehicle_load_pct = np.random.uniform(0.3, 1.2, n_samples)
    traffic_factor = np.random.uniform(1.0, 2.0, n_samples)
    weather_factor = np.random.uniform(1.0, 2.0, n_samples)
    warehouse_processing_hours = np.random.uniform(0.5, 14.0, n_samples)
    carrier_on_time_rate = np.random.uniform(0.70, 0.99, n_samples)

    # 2. Physics & Logistics Rule-based Target Labeling
    # Calculate a continuous delay score based on domain multipliers:
    # Baseline delay risk score formula:
    composite_delay_score = (
        (traffic_factor - 1.0) * 2.5 +
        (weather_factor - 1.0) * 3.0 +
        (vehicle_load_pct > 0.95).astype(int) * 1.5 +
        (warehouse_processing_hours / 10.0) * 1.2 +
        (1.0 - carrier_on_time_rate) * 4.0 +
        np.random.normal(0, 0.3, n_samples) # gaussian noise
    )

    # Map continuous composite score to 3 discrete risk classes:
    # 0 = Low Risk, 1 = Medium Risk, 2 = High Risk
    delay_risk_label = np.zeros(n_samples, dtype=int)
    delay_risk_label[composite_delay_score >= 1.4] = 1
    delay_risk_label[composite_delay_score >= 2.8] = 2

    # Create DataFrame
    df = pd.DataFrame({
        "distance_km": distance_km,
        "avg_transit_hours": avg_transit_hours,
        "vehicle_load_pct": vehicle_load_pct,
        "simulated_traffic_factor": traffic_factor,
        "simulated_weather_factor": weather_factor,
        "warehouse_processing_hours": warehouse_processing_hours,
        "carrier_on_time_rate": carrier_on_time_rate,
        "delay_risk_level": delay_risk_label
    })

    return df

def train_and_save_model():
    print("Step 1: Generating supply-chain training dataset (2,500 samples)...")
    df = generate_synthetic_training_data()

    X = df[[
        "distance_km",
        "avg_transit_hours",
        "vehicle_load_pct",
        "simulated_traffic_factor",
        "simulated_weather_factor",
        "warehouse_processing_hours",
        "carrier_on_time_rate"
    ]]
    y = df["delay_risk_level"]

    # Step 2: Train / Test Split (80% training, 20% validation)
    print("Step 2: Performing 80/20 stratified train-test split...")
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.20, random_state=42, stratify=y
    )

    # Step 3: Feature Scaling
    print("Step 3: Fitting StandardScaler for numerical feature normalization...")
    scaler = StandardScaler()
    X_train_scaled = scaler.fit_transform(X_train)
    X_test_scaled = scaler.transform(X_test)

    # Step 4: Model Instantiation & Fitting
    print("Step 4: Training RandomForestClassifier (n_estimators=100)...")
    clf = RandomForestClassifier(
        n_estimators=100,
        max_depth=8,
        random_state=42,
        class_weight="balanced"
    )
    clf.fit(X_train_scaled, y_train)

    # Step 5: Model Evaluation
    y_pred = clf.predict(X_test_scaled)
    acc = accuracy_score(y_test, y_pred)
    print(f"\n================ MODEL TRAINED SUCCESSFULLY ================")
    print(f"Accuracy Score: {acc * 100:.2f}%")
    print("\nDetailed Classification Report:")
    print(classification_report(y_test, y_pred, target_names=["Low Risk (0)", "Medium Risk (1)", "High Risk (2)"]))

    # Print Feature Importances for model explainability
    print("Feature Importances Ranking:")
    importances = clf.feature_importances_
    for feat, imp in sorted(zip(X.columns, importances), key=lambda x: x[1], reverse=True):
        print(f"  - {feat:30s}: {imp * 100:.2f}%")

    # Step 6: Serialize model & scaler artifacts to disk
    model_dir = os.path.dirname(os.path.abspath(__file__))
    model_path = os.path.join(model_dir, "delay_model.joblib")
    scaler_path = os.path.join(model_dir, "scaler.joblib")

    joblib.dump(clf, model_path)
    joblib.dump(scaler, scaler_path)
    print(f"\nSaved trained model artifact to: {model_path}")
    print(f"Saved fitted scaler artifact to: {scaler_path}")

if __name__ == "__main__":
    train_and_save_model()
