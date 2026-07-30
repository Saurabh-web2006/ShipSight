from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/drivers", tags=["Drivers"])

@router.get("", response_model=List[schemas.DriverBase])
def get_drivers(db: Session = Depends(get_db)):
    return db.query(models.Driver).all()
