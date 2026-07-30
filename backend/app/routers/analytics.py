from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app import models
from app.services.analytics_engine import analytics_engine_instance

router = APIRouter(prefix="/analytics", tags=["Analytics & Reporting"])

@router.get("/dashboard")
def get_analytics_dashboard(db: Session = Depends(get_db)):
    shipments = db.query(models.Shipment).all()
    carriers = db.query(models.Carrier).all()
    routes = db.query(models.Route).all()
    returns_data = db.query(models.Return).all()
    exceptions_data = db.query(models.Exception).all()

    return analytics_engine_instance.generate_dashboard_analytics(
        shipments, carriers, routes, returns_data, exceptions_data
    )
