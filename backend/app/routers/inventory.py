from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy.orm import Session
from typing import List
from datetime import datetime
from app.database import get_db
from app import models, schemas
from app.services.inventory_analyzer import inventory_analyzer_instance

router = APIRouter(prefix="/inventory", tags=["Inventory Monitoring"])

class RestockRequest(BaseModel):
    quantity: int = 100

@router.get("", response_model=List[schemas.InventoryBase])
def get_inventory(db: Session = Depends(get_db)):
    return db.query(models.Inventory).all()

@router.get("/analytics")
def get_inventory_analytics(db: Session = Depends(get_db)):
    items = db.query(models.Inventory).all()
    warehouses = db.query(models.Warehouse).all()
    return inventory_analyzer_instance.analyze_inventory(items, warehouses)

@router.post("/{inventory_id}/restock")
def restock_inventory_item(inventory_id: int, payload: RestockRequest, db: Session = Depends(get_db)):
    item = db.query(models.Inventory).filter(models.Inventory.id == inventory_id).first()
    if not item:
        raise HTTPException(status_code=404, detail="Inventory SKU not found")

    old_qty = item.quantity
    item.quantity += payload.quantity
    
    # Create notification
    notif = models.CustomerNotification(
        id=f"NTF-RESTOCK-{int(datetime.utcnow().timestamp())}",
        shipment_id_or_return_id=item.sku,
        message=f"Purchase Order Completed: Restocked SKU '{item.sku}' at {item.warehouse_id} with +{payload.quantity} units (new level: {item.quantity}).",
        sent_at=datetime.utcnow()
    )
    db.add(notif)
    db.commit()

    return {
        "status": "success",
        "sku": item.sku,
        "previous_quantity": old_qty,
        "new_quantity": item.quantity,
        "message": f"Restocked +{payload.quantity} units for {item.sku}."
    }
