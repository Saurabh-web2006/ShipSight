from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime, timedelta
from app.database import get_db
from app import models, schemas
from app.services.returns_analyzer import returns_analyzer_instance

router = APIRouter(prefix="/returns", tags=["Returns Management"])

class ScheduleBatchRequest(BaseModel):
    paired_shipment_id: str

@router.get("", response_model=List[schemas.ReturnBase])
def get_returns(db: Session = Depends(get_db)):
    return db.query(models.Return).all()

@router.get("/analytics")
def get_returns_analytics(db: Session = Depends(get_db)):
    returns_data = db.query(models.Return).all()
    shipments_data = db.query(models.Shipment).all()
    return returns_analyzer_instance.analyze_returns(returns_data, shipments_data)

@router.post("/{return_id}/schedule-batch")
def schedule_batched_return(return_id: str, payload: ScheduleBatchRequest, db: Session = Depends(get_db)):
    ret = db.query(models.Return).filter(models.Return.id == return_id).first()
    if not ret:
        raise HTTPException(status_code=404, detail="Return request not found")

    ret.status = "Scheduled"
    ret.pickup_scheduled_at = datetime.utcnow() + timedelta(hours=18)

    # Log notification
    notif = models.CustomerNotification(
        id=f"NTF-RET-BATCH-{int(datetime.utcnow().timestamp())}",
        shipment_id_or_return_id=ret.id,
        message=f"Reverse Logistics Optimized: Return {ret.id} pickup scheduled with forward shipment {payload.paired_shipment_id} to save fuel & operational cost.",
        sent_at=datetime.utcnow()
    )
    db.add(notif)
    db.commit()

    return {
        "status": "success",
        "return_id": ret.id,
        "new_status": ret.status,
        "pickup_scheduled_at": ret.pickup_scheduled_at.isoformat(),
        "message": f"Return {ret.id} batched successfully with shipment {payload.paired_shipment_id}."
    }
