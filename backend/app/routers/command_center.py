from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.services.command_center_aggregator import command_center_aggregator_instance

router = APIRouter(prefix="/command-center", tags=["Command Center Master Dashboard"])

@router.get("/summary")
def get_command_center_summary(db: Session = Depends(get_db)):
    return command_center_aggregator_instance.get_unified_command_center_summary(db)
