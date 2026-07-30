from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/carriers", tags=["Carriers"])

@router.get("", response_model=List[schemas.CarrierBase])
def get_carriers(db: Session = Depends(get_db)):
    return db.query(models.Carrier).all()
