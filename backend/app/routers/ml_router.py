from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.ml.predictor import predictor_instance

router = APIRouter(prefix="/predict-delay", tags=["AI Delay Risk Prediction"])

class DelayPredictionRequest(BaseModel):
    distance_km: float = Field(..., example=1270.0)
    avg_transit_hours: float = Field(..., example=18.5)
    vehicle_load_pct: float = Field(..., example=0.85)
    simulated_traffic_factor: float = Field(..., example=1.3)
    simulated_weather_factor: float = Field(..., example=1.2)
    warehouse_processing_hours: float = Field(..., example=4.5)
    carrier_on_time_rate: float = Field(..., example=0.94)

@router.post("")
def predict_delay(request: DelayPredictionRequest):
    """
    Serves ML scikit-learn advisory delay risk predictions for given telemetry inputs.
    """
    try:
        result = predictor_instance.predict(
            distance_km=request.distance_km,
            avg_transit_hours=request.avg_transit_hours,
            vehicle_load_pct=request.vehicle_load_pct,
            simulated_traffic_factor=request.simulated_traffic_factor,
            simulated_weather_factor=request.simulated_weather_factor,
            warehouse_processing_hours=request.warehouse_processing_hours,
            carrier_on_time_rate=request.carrier_on_time_rate,
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/shipment/{shipment_id}")
def predict_delay_for_shipment(shipment_id: str, db: Session = Depends(get_db)):
    """
    Computes real-time advisory AI delay prediction for a stored shipment.
    """
    shipment = db.query(models.Shipment).filter(models.Shipment.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    carrier = shipment.carrier
    carrier_rate = carrier.on_time_rate if carrier else 0.90

    # Derive traffic and weather factors dynamically based on status & current location
    traffic_factor = 1.6 if shipment.status == "Delayed" else 1.25
    weather_factor = 1.5 if shipment.status == "Delayed" else 1.15

    # Compute prediction using model
    result = predictor_instance.predict(
        distance_km=1200.0, # Default distance baseline
        avg_transit_hours=18.0,
        vehicle_load_pct=0.88,
        simulated_traffic_factor=traffic_factor,
        simulated_weather_factor=weather_factor,
        warehouse_processing_hours=5.0,
        carrier_on_time_rate=carrier_rate
    )
    result["shipment_id"] = shipment.id
    result["status"] = shipment.status
    return result
