import asyncio
import random

from datetime import datetime, timedelta
from app.database import SessionLocal
from app import models

class LogisticsSimulator:
    def __init__(self):
        self.is_running = False
        self._task = None

    def step(self):
        """Perform a single deterministic simulation step on active shipments."""
        db = SessionLocal()
        try:
            active_shipments = db.query(models.Shipment).filter(
                models.Shipment.status.in_(["In Transit", "Delayed", "Out for Delivery", "At Hub"])
            ).all()

            updated_count = 0
            for shp in active_shipments:
                # If At Hub, 50% chance to move to In Transit
                if shp.status == "At Hub":
                    if random.random() > 0.5:
                        shp.status = "In Transit"
                        updated_count += 1
                    continue

                # Compute distance vector to destination
                d_lat = shp.dest_lat - shp.current_lat
                d_lng = shp.dest_lng - shp.current_lng
                distance_left = (d_lat**2 + d_lng**2) ** 0.5

                if distance_left > 0.3:
                    # Move 5% closer to destination
                    step_fraction = 0.05 + random.uniform(-0.01, 0.02)
                    shp.current_lat += d_lat * step_fraction
                    shp.current_lng += d_lng * step_fraction
                    
                    # Occasional random delay simulation
                    if random.random() < 0.08 and shp.status != "Delayed":
                        shp.status = "Delayed"
                        shp.delay_risk_score = min(0.95, shp.delay_risk_score + 0.3)
                        shp.eta = shp.eta + timedelta(hours=random.randint(2, 6))
                    elif shp.status == "Delayed" and random.random() < 0.2:
                        shp.status = "In Transit"
                        shp.delay_risk_score = max(0.1, shp.delay_risk_score - 0.2)
                
                elif distance_left > 0.05:
                    shp.status = "Out for Delivery"
                    shp.current_lat += d_lat * 0.3
                    shp.current_lng += d_lng * 0.3
                else:
                    shp.status = "Delivered"
                    shp.current_lat = shp.dest_lat
                    shp.current_lng = shp.dest_lng
                    shp.actual_delivery = datetime.utcnow()
                    shp.delay_risk_score = 0.05
                
                updated_count += 1

            db.commit()
            return {"status": "success", "updated_shipments": updated_count}
        except Exception as e:
            db.rollback()
            return {"status": "error", "message": str(e)}
        finally:
            db.close()

    async def run_loop(self, interval_seconds: int = 5):
        self.is_running = True
        print(f"Simulator started (interval: {interval_seconds}s)...")
        while self.is_running:
            self.step()
            await asyncio.sleep(interval_seconds)

    def start(self, interval_seconds: int = 5):
        if not self.is_running:
            self._task = asyncio.create_task(self.run_loop(interval_seconds))
            return True
        return False

    def stop(self):
        if self.is_running:
            self.is_running = False
            if self._task:
                self._task.cancel()
            return True
        return False

simulator_instance = LogisticsSimulator()
