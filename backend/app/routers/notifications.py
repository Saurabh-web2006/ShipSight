from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app import models, schemas
from app.services.notification_manager import notification_manager_instance

router = APIRouter(prefix="/notifications", tags=["Customer Notification Automation"])

class SendNotificationRequest(BaseModel):
    target_id: str
    message: str
    channel: Optional[str] = "SMS Alert"

@router.get("", response_model=List[schemas.CustomerNotificationBase])
def get_notifications(db: Session = Depends(get_db)):
    return db.query(models.CustomerNotification).order_by(models.CustomerNotification.sent_at.desc()).all()

@router.post("/send")
def send_simulated_notification(payload: SendNotificationRequest, db: Session = Depends(get_db)):
    formatted = notification_manager_instance.format_notification(
        target_id=payload.target_id,
        message=payload.message,
        channel=payload.channel or "SMS Alert"
    )

    notif = models.CustomerNotification(
        id=formatted["id"],
        shipment_id_or_return_id=payload.target_id,
        message=formatted["message"],
        sent_at=formatted["sent_at"]
    )
    db.add(notif)
    db.commit()

    return {
        "status": "success",
        "notification_id": notif.id,
        "channel": payload.channel,
        "message": notif.message,
        "sent_at": notif.sent_at.isoformat()
    }
