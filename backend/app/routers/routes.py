from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from app.database import get_db
from app import models, schemas

router = APIRouter(prefix="/routes", tags=["Routes"])

@router.get("", response_model=List[schemas.RouteBase])
def get_routes(db: Session = Depends(get_db)):
    return db.query(models.Route).all()
