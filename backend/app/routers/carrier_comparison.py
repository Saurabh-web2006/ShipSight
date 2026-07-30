from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from typing import Optional
from app.database import get_db
from app import models
from app.services.carrier_evaluator import carrier_evaluator_instance

router = APIRouter(prefix="/carrier-comparison", tags=["Carrier Comparison Engine"])

@router.get("")
def compare_carriers(
    route_id: Optional[str] = Query(None, description="Route ID to compare carriers for"),
    db: Session = Depends(get_db)
):
    carriers = db.query(models.Carrier).all()

    route_name = "Selected Transport Corridor"
    route_distance = 0
    route_transit = 0
    if route_id:
        rt = db.query(models.Route).filter(models.Route.id == route_id).first()
        if rt:
            route_name = f"{rt.origin} → {rt.destination}"
            route_distance = rt.distance
            route_transit = rt.avg_transit_time

    result = carrier_evaluator_instance.evaluate_carriers_for_route(
        carriers, route_name=route_name,
        route_distance=route_distance, route_transit_hours=route_transit
    )
    return result

@router.get("/routes")
def compare_carriers_all_routes(db: Session = Depends(get_db)):
    carriers = db.query(models.Carrier).all()
    routes = db.query(models.Route).all()

    route_evaluations = []
    for rt in routes:
        route_name = f"{rt.origin} → {rt.destination}"
        eval_res = carrier_evaluator_instance.evaluate_carriers_for_route(
            carriers, route_name=route_name,
            route_distance=rt.distance, route_transit_hours=rt.avg_transit_time
        )
        route_evaluations.append({
            "route_id": rt.id,
            "origin": rt.origin,
            "destination": rt.destination,
            "distance": rt.distance,
            "formatted_insight": eval_res["formatted_insight"],
            "top_carrier": eval_res["top_carrier"],
        })

    return route_evaluations
