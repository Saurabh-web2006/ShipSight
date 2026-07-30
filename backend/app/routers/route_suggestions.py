from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from app.database import get_db
from app import models
from app.services.route_suggester import route_suggester_instance

router = APIRouter(prefix="/route-suggestions", tags=["Smart Route Suggestions"])

class AcceptRouteRequest(BaseModel):
    route_id: str
    est_transit_hours: float

@router.get("/shipment/{shipment_id}")
def get_route_suggestions_for_shipment(shipment_id: str, db: Session = Depends(get_db)):
    """
    Generates smart route suggestions for an active shipment.
    """
    shipment = db.query(models.Shipment).filter(models.Shipment.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    traffic = 1.7 if shipment.status == "Delayed" else 1.3
    weather = 1.5 if shipment.status == "Delayed" else 1.25

    suggestions = route_suggester_instance.suggest_routes(
        origin=shipment.origin,
        destination=shipment.destination,
        current_distance_km=1250.0,
        traffic_factor=traffic,
        weather_factor=weather
    )
    suggestions["shipment_id"] = shipment.id
    suggestions["current_status"] = shipment.status
    return suggestions

@router.post("/shipment/{shipment_id}/accept")
def accept_route_suggestion(shipment_id: str, payload: AcceptRouteRequest, db: Session = Depends(get_db)):
    """
    Ops Action: Controller explicitly accepts a route suggestion (updates ETA & clears delay status).
    """
    shipment = db.query(models.Shipment).filter(models.Shipment.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")

    # Update shipment ETA based on accepted route hours
    new_eta = datetime.utcnow() + timedelta(hours=payload.est_transit_hours)
    shipment.eta = new_eta
    if shipment.status == "Delayed":
        shipment.status = "In Transit"
    shipment.delay_risk_score = max(0.15, shipment.delay_risk_score - 0.35)

    # Log notification
    notif = models.CustomerNotification(
        id=f"NTF-ROUTE-{int(datetime.utcnow().timestamp())}",
        shipment_id_or_return_id=shipment.id,
        message=f"Ops Reroute Approved: Shipment {shipment.id} accepted optimal route {payload.route_id}. New ETA: {new_eta.strftime('%b %d, %H:%M')}.",
        sent_at=datetime.utcnow()
    )
    db.add(notif)
    db.commit()

    return {
        "status": "success",
        "message": f"Route {payload.route_id} accepted by Operations. Shipment {shipment.id} updated.",
        "new_eta": new_eta.isoformat(),
        "new_status": shipment.status
    }

@router.post("/shipment/{shipment_id}/reject")
def reject_route_suggestion(shipment_id: str, db: Session = Depends(get_db)):
    """
    Ops Action: Controller rejects route suggestion, maintaining current routing.
    """
    return {
        "status": "rejected",
        "message": f"Route suggestion rejected for {shipment_id}. Original transit plan retained."
    }
