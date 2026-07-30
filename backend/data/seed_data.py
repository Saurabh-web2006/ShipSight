import os
import sys
import pandas as pd
import numpy as np
from datetime import datetime, timedelta

# Ensure backend root is on sys.path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from app.database import engine, SessionLocal, Base
from app import models

def generate_and_seed():
    print("Creating SQLite database tables...")
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)

    db = SessionLocal()

    try:
        # 1. Seed Carriers
        carriers_data = [
            models.Carrier(id="CAR-001", name="Apex Logistics (3PL)", type="3PL", avg_cost=450.0, on_time_rate=0.94, damage_rate=0.012),
            models.Carrier(id="CAR-002", name="Swift Express (3PL)", type="3PL", avg_cost=520.0, on_time_rate=0.97, damage_rate=0.005),
            models.Carrier(id="CAR-003", name="Global Freight (3PL)", type="3PL", avg_cost=380.0, on_time_rate=0.88, damage_rate=0.025),
            models.Carrier(id="CAR-004", name="In-House Fleet Tower", type="in-house", avg_cost=410.0, on_time_rate=0.96, damage_rate=0.008),
            models.Carrier(id="CAR-005", name="Titan Transcontinental", type="3PL", avg_cost=490.0, on_time_rate=0.91, damage_rate=0.018),
        ]
        db.add_all(carriers_data)

        # 2. Seed Drivers
        drivers_data = [
            models.Driver(id="DRV-101", name="Marcus Vance", hours_worked=34.5, compliance_status="Compliant"),
            models.Driver(id="DRV-102", name="Elena Rostova", hours_worked=48.0, compliance_status="Warning"),
            models.Driver(id="DRV-103", name="David Chen", hours_worked=22.0, compliance_status="Compliant"),
            models.Driver(id="DRV-104", name="Sarah Jenkins", hours_worked=56.5, compliance_status="Violation"),
            models.Driver(id="DRV-105", name="Amir Khan", hours_worked=39.0, compliance_status="Compliant"),
        ]
        db.add_all(drivers_data)

        # 3. Seed Vehicles
        vehicles_data = [
            models.Vehicle(id="VEH-201", type="Semi-Truck (Refrigerated)", capacity=24000.0, current_location="Chicago, IL", status="Active", driver_id="DRV-101"),
            models.Vehicle(id="VEH-202", type="Cargo Van (Electric)", capacity=3500.0, current_location="New York, NY", status="Active", driver_id="DRV-103"),
            models.Vehicle(id="VEH-203", type="Semi-Truck (Standard)", capacity=28000.0, current_location="St. Louis, MO", status="Maintenance", driver_id="DRV-102"),
            models.Vehicle(id="VEH-204", type="Freight Train Container", capacity=80000.0, current_location="Denver, CO", status="Active", driver_id="DRV-105"),
            models.Vehicle(id="VEH-205", type="Cargo Van", capacity=4000.0, current_location="Dallas, TX", status="Idle", driver_id=None),
        ]
        db.add_all(vehicles_data)

        # 4. Seed Warehouses
        warehouses_data = [
            models.Warehouse(id="WH-US-EAST", location="Newark, NJ", capacity=150000),
            models.Warehouse(id="WH-US-MIDWEST", location="Chicago, IL", capacity=200000),
            models.Warehouse(id="WH-US-WEST", location="Los Angeles, CA", capacity=180000),
            models.Warehouse(id="WH-US-SOUTH", location="Dallas, TX", capacity=120000),
        ]
        db.add_all(warehouses_data)

        # 5. Seed Inventory
        inventories_data = [
            models.Inventory(sku="SKU-ELEC-901", warehouse_id="WH-US-EAST", quantity=145, reorder_point=50),
            models.Inventory(sku="SKU-ELEC-902", warehouse_id="WH-US-EAST", quantity=18, reorder_point=30),  # Alert: low stock
            models.Inventory(sku="SKU-AUTO-304", warehouse_id="WH-US-MIDWEST", quantity=420, reorder_point=100),
            models.Inventory(sku="SKU-AUTO-305", warehouse_id="WH-US-MIDWEST", quantity=12, reorder_point=40),  # Alert: low stock
            models.Inventory(sku="SKU-PHARM-11", warehouse_id="WH-US-WEST", quantity=950, reorder_point=200),
            models.Inventory(sku="SKU-APPRL-88", warehouse_id="WH-US-SOUTH", quantity=5, reorder_point=25),   # Alert: low stock
            models.Inventory(sku="SKU-FOOD-404", warehouse_id="WH-US-SOUTH", quantity=1200, reorder_point=300),
        ]
        db.add_all(inventories_data)

        # 6. Seed Routes
        routes_data = [
            models.Route(id="RT-101", origin="New York, NY", destination="Chicago, IL", distance=1270.0, avg_transit_time=18.5),
            models.Route(id="RT-102", origin="Chicago, IL", destination="Denver, CO", distance=1610.0, avg_transit_time=22.0),
            models.Route(id="RT-103", origin="Los Angeles, CA", destination="Seattle, WA", distance=1820.0, avg_transit_time=26.0),
            models.Route(id="RT-104", origin="Dallas, TX", destination="Atlanta, GA", distance=1260.0, avg_transit_time=17.0),
            models.Route(id="RT-105", origin="Newark, NJ", destination="Miami, FL", distance=1900.0, avg_transit_time=27.0),
        ]
        db.add_all(routes_data)

        # 7. Seed Shipments (20 real-world shipments across US hubs)
        cities_coords = {
            "New York, NY": (40.7128, -74.0060),
            "Chicago, IL": (41.8781, -87.6298),
            "Denver, CO": (39.7392, -104.9903),
            "Los Angeles, CA": (34.0522, -118.2437),
            "Seattle, WA": (47.6062, -122.3321),
            "Dallas, TX": (32.7767, -96.7970),
            "Atlanta, GA": (33.7490, -84.3880),
            "Miami, FL": (25.7617, -80.1918),
            "St. Louis, MO": (38.6270, -90.1994),
            "Newark, NJ": (40.7357, -74.1724),
        }

        shipments_raw = [
            ("SHP-1001", "New York, NY", "Chicago, IL", "In Transit", 0.45, "CAR-001", 12),
            ("SHP-1002", "Chicago, IL", "Denver, CO", "Delayed", 0.85, "CAR-003", 26),
            ("SHP-1003", "Los Angeles, CA", "Seattle, WA", "Out for Delivery", 0.15, "CAR-002", 4),
            ("SHP-1004", "Dallas, TX", "Atlanta, GA", "In Transit", 0.30, "CAR-004", 14),
            ("SHP-1005", "Newark, NJ", "Miami, FL", "At Hub", 0.65, "CAR-005", 22),
            ("SHP-1006", "Chicago, IL", "New York, NY", "In Transit", 0.20, "CAR-001", 8),
            ("SHP-1007", "Seattle, WA", "Los Angeles, CA", "Delivered", 0.05, "CAR-002", -2),
            ("SHP-1008", "Denver, CO", "Dallas, TX", "Delayed", 0.90, "CAR-003", 30),
            ("SHP-1009", "Atlanta, GA", "Newark, NJ", "In Transit", 0.35, "CAR-004", 10),
            ("SHP-1010", "Miami, FL", "Chicago, IL", "Out for Delivery", 0.10, "CAR-005", 2),
            ("SHP-1011", "New York, NY", "Dallas, TX", "In Transit", 0.50, "CAR-001", 18),
            ("SHP-1012", "Los Angeles, CA", "Denver, CO", "At Hub", 0.40, "CAR-002", 15),
        ]

        now = datetime.utcnow()
        shipments_data = []

        for shp_id, orig, dest, status, risk, car_id, eta_hours in shipments_raw:
            orig_lat, orig_lng = cities_coords[orig]
            dest_lat, dest_lng = cities_coords[dest]
            
            # compute interpolated current position based on status
            if status == "Delivered":
                curr_lat, curr_lng = dest_lat, dest_lng
                actual_del = now - timedelta(hours=2)
            elif status == "Out for Delivery":
                curr_lat = dest_lat + 0.05
                curr_lng = dest_lng - 0.05
                actual_del = None
            elif status in ["In Transit", "Delayed"]:
                curr_lat = (orig_lat + dest_lat) / 2.0 + (np.random.rand() * 0.2 - 0.1)
                curr_lng = (orig_lng + dest_lng) / 2.0 + (np.random.rand() * 0.2 - 0.1)
                actual_del = None
            else: # At Hub
                curr_lat, curr_lng = orig_lat, orig_lng
                actual_del = None

            eta_time = now + timedelta(hours=eta_hours)

            shipments_data.append(
                models.Shipment(
                    id=shp_id,
                    origin=orig,
                    destination=dest,
                    origin_lat=orig_lat,
                    origin_lng=orig_lng,
                    dest_lat=dest_lat,
                    dest_lng=dest_lng,
                    current_lat=curr_lat,
                    current_lng=curr_lng,
                    status=status,
                    eta=eta_time,
                    actual_delivery=actual_del,
                    delay_risk_score=risk,
                    carrier_id=car_id,
                )
            )

        db.add_all(shipments_data)

        # 8. Seed Returns
        returns_data = [
            models.Return(id="RET-501", original_shipment_id="SHP-1002", reason="Damaged Packaging", status="Pending", pickup_scheduled_at=now + timedelta(days=1)),
            models.Return(id="RET-502", original_shipment_id="SHP-1007", reason="Wrong Item Delivered", status="In Transit", pickup_scheduled_at=now - timedelta(hours=6)),
            models.Return(id="RET-503", original_shipment_id="SHP-1008", reason="Customer Canceled", status="Scheduled", pickup_scheduled_at=now + timedelta(days=2)),
        ]
        db.add_all(returns_data)

        # 9. Seed Exceptions
        exceptions_data = [
            models.Exception(id="EXP-901", shipment_id="SHP-1002", type="Vehicle Breakdown", detected_at=now - timedelta(hours=4), resolution="Dispatched replacement vehicle VEH-201", status="Investigating"),
            models.Exception(id="EXP-902", shipment_id="SHP-1008", type="Severe Weather", detected_at=now - timedelta(hours=12), resolution="Rerouting via Interstate 80", status="Open"),
            models.Exception(id="EXP-903", shipment_id="SHP-1005", type="Customs Hold", detected_at=now - timedelta(hours=24), resolution="Documentation submitted", status="Resolved"),
        ]
        db.add_all(exceptions_data)

        # 10. Seed Customer Notifications
        notifications_data = [
            models.CustomerNotification(id="NTF-701", shipment_id_or_return_id="SHP-1002", message="Alert: Your shipment SHP-1002 has encountered a delay due to engine maintenance. Updated ETA: Tomorrow 2:00 PM.", sent_at=now - timedelta(hours=3)),
            models.CustomerNotification(id="NTF-702", shipment_id_or_return_id="SHP-1003", message="Good news! Shipment SHP-1003 is out for delivery with Swift Express.", sent_at=now - timedelta(hours=1)),
            models.CustomerNotification(id="NTF-703", shipment_id_or_return_id="RET-501", message="Return RET-501 pickup has been scheduled for tomorrow morning.", sent_at=now - timedelta(hours=5)),
        ]
        db.add_all(notifications_data)

        db.commit()
        print("Database populated successfully!")

        # 11. Generate Kaggle static dataset CSV for audit & analytics
        dataset_records = []
        for s in shipments_data:
            dataset_records.append({
                "Shipment_ID": s.id,
                "Origin": s.origin,
                "Destination": s.destination,
                "Status": s.status,
                "Delay_Risk_Score": s.delay_risk_score,
                "Carrier_ID": s.carrier_id,
                "ETA": s.eta.isoformat(),
            })
        df = pd.DataFrame(dataset_records)
        csv_path = os.path.join(os.path.dirname(__file__), "supply_chain_dataset.csv")
        df.to_csv(csv_path, index=False)
        print(f"Kaggle-structured static CSV saved to {csv_path}")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    generate_and_seed()
