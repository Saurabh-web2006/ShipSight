from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/shipments", tags=["Shipments"])

@router.get("", response_model=List[schemas.ShipmentBase])
def get_shipments(
    status: Optional[str] = Query(None, description="Filter by shipment status"),
    carrier_id: Optional[str] = Query(None, description="Filter by carrier ID"),
    db: Session = Depends(get_db)
):
    query = db.query(models.Shipment)
    if status:
        query = query.filter(models.Shipment.status == status)
    if carrier_id:
        query = query.filter(models.Shipment.carrier_id == carrier_id)
    return query.all()

@router.get("/{shipment_id}", response_model=schemas.ShipmentBase)
def get_shipment_by_id(shipment_id: str, db: Session = Depends(get_db)):
    shipment = db.query(models.Shipment).filter(models.Shipment.id == shipment_id).first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return shipment
