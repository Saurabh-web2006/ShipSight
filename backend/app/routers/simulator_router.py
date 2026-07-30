from fastapi import APIRouter
from app.simulator import simulator_instance

router = APIRouter(prefix="/simulator", tags=["Simulator"])

@router.get("/status")
def get_simulator_status():
    return {"is_running": simulator_instance.is_running}

@router.post("/step")
def trigger_step():
    return simulator_instance.step()

@router.post("/toggle")
def toggle_simulator():
    if simulator_instance.is_running:
        simulator_instance.stop()
        return {"is_running": False, "message": "Simulator stopped"}
    else:
        simulator_instance.start(interval_seconds=5)
        return {"is_running": True, "message": "Simulator started"}
