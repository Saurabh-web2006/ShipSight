import os
import joblib
import numpy as np
import pandas as pd

class AIDelayPredictor:
    def __init__(self):
        model_dir = os.path.dirname(os.path.abspath(__file__))
        self.model_path = os.path.join(model_dir, "delay_model.joblib")
        self.scaler_path = os.path.join(model_dir, "scaler.joblib")
        self.model = None
        self.scaler = None
        self.load_artifacts()

    def load_artifacts(self):
        if os.path.exists(self.model_path) and os.path.exists(self.scaler_path):
            self.model = joblib.load(self.model_path)
            self.scaler = joblib.load(self.scaler_path)
        else:
            self.model = None
            self.scaler = None

    def predict(
        self,
        distance_km: float,
        avg_transit_hours: float,
        vehicle_load_pct: float,
        simulated_traffic_factor: float,
        simulated_weather_factor: float,
        warehouse_processing_hours: float,
        carrier_on_time_rate: float
    ):
        if self.model is None or self.scaler is None:
            self.load_artifacts()
            if self.model is None:
                raise RuntimeError("ML model artifacts not trained yet. Run train.py first.")

        # Input feature vector array
        features_df = pd.DataFrame([{
            "distance_km": distance_km,
            "avg_transit_hours": avg_transit_hours,
            "vehicle_load_pct": vehicle_load_pct,
            "simulated_traffic_factor": simulated_traffic_factor,
            "simulated_weather_factor": simulated_weather_factor,
            "warehouse_processing_hours": warehouse_processing_hours,
            "carrier_on_time_rate": carrier_on_time_rate
        }])

        scaled_features = self.scaler.transform(features_df)
        pred_class = int(self.model.predict(scaled_features)[0])
        probabilities = self.model.predict_proba(scaled_features)[0]

        risk_levels = {0: "Low", 1: "Medium", 2: "High"}
        risk_level = risk_levels.get(pred_class, "Low")
        confidence_pct = round(float(probabilities[pred_class]) * 100, 1)

        # Generate human-readable plain-language explanation
        reasons = []
        if simulated_traffic_factor > 1.4:
            reasons.append(f"heavy traffic congestion ({simulated_traffic_factor:.1f}x factor)")
        if simulated_weather_factor > 1.4:
            reasons.append(f"adverse weather conditions ({simulated_weather_factor:.1f}x severity)")
        if vehicle_load_pct > 0.95:
            reasons.append(f"high vehicle capacity utilization ({int(vehicle_load_pct * 100)}% load)")
        if warehouse_processing_hours > 6.0:
            reasons.append(f"hub handling bottleneck ({warehouse_processing_hours:.1f}h processing time)")
        if carrier_on_time_rate < 0.90:
            reasons.append(f"carrier historical delay trend ({int(carrier_on_time_rate * 100)}% on-time rate)")

        if not reasons:
            explanation = "Clear transit conditions across route, vehicle capacity, and carrier history."
        else:
            explanation = f"{risk_level} Delay Risk driven by " + ", and ".join(reasons) + "."

        return {
            "risk_level": risk_level,
            "risk_code": pred_class,
            "risk_score": float(probabilities[2] * 0.7 + probabilities[1] * 0.3), # continuous score
            "confidence_percent": confidence_pct,
            "explanation": explanation,
            "is_advisory": True # Explicitly advisory per prompt constraint
        }

predictor_instance = AIDelayPredictor()
