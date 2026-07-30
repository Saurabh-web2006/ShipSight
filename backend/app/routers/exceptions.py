from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List, Optional
from datetime import datetime
from app.database import get_db
from app import models, schemas
from app.services.exception_detector import exception_detector_instance

router = APIRouter(prefix="/exceptions", tags=["Exceptions & Alert Management"])

class ResolveExceptionRequest(BaseModel):
    action_note: Optional[str] = "Corrective action executed by operations controller."

@router.get("", response_model=List[schemas.ExceptionBase])
def get_exceptions(db: Session = Depends(get_db)):
    return db.query(models.Exception).all()

@router.get("/detected")
def get_detected_exceptions(db: Session = Depends(get_db)):
    exceptions_db = db.query(models.Exception).all()
    shipments_db = db.query(models.Shipment).all()
    vehicles_db = db.query(models.Vehicle).all()
    drivers_db = db.query(models.Driver).all()
    inventory_db = db.query(models.Inventory).all()

    return exception_detector_instance.detect_system_exceptions(
        exceptions_db, shipments_db, vehicles_db, drivers_db, inventory_db
    )

@router.post("/{exception_id}/resolve")
def resolve_exception(exception_id: str, payload: ResolveExceptionRequest, db: Session = Depends(get_db)):
    try:
        # Check if exception already exists in DB
        ex = db.query(models.Exception).filter(models.Exception.id == exception_id).first()
        
        if not ex:
            # Create new DB record for dynamically detected exception
            target_shipment = None
            if exception_id.startswith("EXP-SHP-") or not ("VEH" in exception_id or "INV" in exception_id or "DRV" in exception_id):
                shp_id = exception_id.replace("EXP-", "")
                shp = db.query(models.Shipment).filter(models.Shipment.id == shp_id).first()
                if shp:
                    target_shipment = shp.id

            ex = models.Exception(
                id=exception_id,
                shipment_id=target_shipment,
                type="System Disruption Resolved",
                detected_at=datetime.utcnow(),
                resolution=payload.action_note,
                status="Resolved"
            )
            db.add(ex)
        else:
            ex.status = "Resolved"
            ex.resolution = payload.action_note

        # Entity specific side-effects upon resolution:
        if "VEH-" in exception_id:
            veh_id = exception_id.split("EXP-VEH-")[-1]
            v = db.query(models.Vehicle).filter(models.Vehicle.id == veh_id).first()
            if v:
                v.status = "Active"
        elif "INV-" in exception_id:
            sku_id = exception_id.split("EXP-INV-")[-1]
            inv = db.query(models.Inventory).filter(models.Inventory.sku == sku_id).first()
            if inv:
                inv.quantity += 100
        elif "DRV-" in exception_id:
            drv_id = exception_id.split("EXP-DRV-")[-1]
            d = db.query(models.Driver).filter(models.Driver.id == drv_id).first()
            if d:
                d.compliance_status = "Compliant"
                d.hours_worked = 32.0

        # Log notification
        notif = models.CustomerNotification(
            id=f"NTF-RESOLVE-{int(datetime.utcnow().timestamp())}",
            shipment_id_or_return_id=exception_id,
            message=f"Disruption Resolved: {exception_id} action executed. Action: {payload.action_note}",
            sent_at=datetime.utcnow()
        )
        db.add(notif)
        db.commit()

        return {
            "status": "success",
            "exception_id": ex.id,
            "new_status": "Resolved",
            "message": f"Exception {ex.id} successfully resolved."
        }
    except Exception as err:
        db.rollback()
        raise HTTPException(status_code=500, detail=str(err))
