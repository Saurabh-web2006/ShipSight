from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from datetime import datetime
from app.database import get_db
from app import models
from app.services.fleet_manager import fleet_manager_instance

router = APIRouter(prefix="/fleet", tags=["Fleet & Driver Management"])

@router.get("/analytics")
def get_fleet_analytics(db: Session = Depends(get_db)):
    vehicles_db = db.query(models.Vehicle).all()
    drivers_db = db.query(models.Driver).all()
    shipments_db = db.query(models.Shipment).all()

    return fleet_manager_instance.analyze_fleet_and_drivers(vehicles_db, drivers_db, shipments_db)

@router.post("/vehicles/{vehicle_id}/toggle-maintenance")
def toggle_vehicle_maintenance(vehicle_id: str, db: Session = Depends(get_db)):
    v = db.query(models.Vehicle).filter(models.Vehicle.id == vehicle_id).first()
    if not v:
        raise HTTPException(status_code=404, detail="Vehicle not found")

    v.status = "Active" if v.status == "Maintenance" else "Maintenance"

    # Log notification
    notif = models.CustomerNotification(
        id=f"NTF-FLEET-MAINT-{int(datetime.utcnow().timestamp())}",
        shipment_id_or_return_id=v.id,
        message=f"Fleet Maintenance Update: Vehicle {v.id} status changed to '{v.status}'.",
        sent_at=datetime.utcnow()
    )
    db.add(notif)
    db.commit()

    return {
        "status": "success",
        "vehicle_id": v.id,
        "new_status": v.status,
        "message": f"Vehicle {v.id} status updated to {v.status}."
    }

@router.post("/drivers/{driver_id}/reset-hours")
def reset_driver_hours(driver_id: str, db: Session = Depends(get_db)):
    d = db.query(models.Driver).filter(models.Driver.id == driver_id).first()
    if not d:
        raise HTTPException(status_code=404, detail="Driver not found")

    old_hours = d.hours_worked
    d.hours_worked = 0.0
    d.compliance_status = "Compliant"

    # Log notification
    notif = models.CustomerNotification(
        id=f"NTF-DRV-REST-{int(datetime.utcnow().timestamp())}",
        shipment_id_or_return_id=d.id,
        message=f"HOS Compliance: Driver {d.name} logged 10-hour rest period. Shift hours reset from {old_hours}h to 0.0h.",
        sent_at=datetime.utcnow()
    )
    db.add(notif)
    db.commit()

    return {
        "status": "success",
        "driver_id": d.id,
        "driver_name": d.name,
        "new_hours": d.hours_worked,
        "new_compliance_status": d.compliance_status,
        "message": f"Driver {d.name} rest period logged. Shift hours reset to 0.0h."
    }
