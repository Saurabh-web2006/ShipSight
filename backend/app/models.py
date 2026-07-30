from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, Text
from sqlalchemy.orm import relationship
from datetime import datetime
from app.database import Base

class Carrier(Base):
    __tablename__ = "carriers"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    type = Column(String, nullable=False)  # 'in-house' or '3PL'
    avg_cost = Column(Float, nullable=False)
    on_time_rate = Column(Float, nullable=False)
    damage_rate = Column(Float, nullable=False)

    shipments = relationship("Shipment", back_populates="carrier")

class Driver(Base):
    __tablename__ = "drivers"

    id = Column(String, primary_key=True, index=True)
    name = Column(String, nullable=False)
    hours_worked = Column(Float, default=0.0)
    compliance_status = Column(String, default="Compliant")  # 'Compliant', 'Warning', 'Violation'

    vehicles = relationship("Vehicle", back_populates="driver")

class Vehicle(Base):
    __tablename__ = "vehicles"

    id = Column(String, primary_key=True, index=True)
    type = Column(String, nullable=False)  # 'Semi-Truck', 'Van', 'Air Freight', 'Cargo Vessel'
    capacity = Column(Float, nullable=False)
    current_location = Column(String, nullable=False)
    status = Column(String, default="Active")  # 'Active', 'Maintenance', 'Idle'
    driver_id = Column(String, ForeignKey("drivers.id"), nullable=True)

    driver = relationship("Driver", back_populates="vehicles")

class Warehouse(Base):
    __tablename__ = "warehouses"

    id = Column(String, primary_key=True, index=True)
    location = Column(String, nullable=False)
    capacity = Column(Integer, nullable=False)

    inventory_items = relationship("Inventory", back_populates="warehouse")

class Inventory(Base):
    __tablename__ = "inventories"

    id = Column(Integer, primary_key=True, autoincrement=True)
    sku = Column(String, index=True, nullable=False)
    warehouse_id = Column(String, ForeignKey("warehouses.id"), nullable=False)
    quantity = Column(Integer, nullable=False, default=0)
    reorder_point = Column(Integer, nullable=False, default=10)

    warehouse = relationship("Warehouse", back_populates="inventory_items")

class Route(Base):
    __tablename__ = "routes"

    id = Column(String, primary_key=True, index=True)
    origin = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    distance = Column(Float, nullable=False)  # in km
    avg_transit_time = Column(Float, nullable=False)  # in hours

class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(String, primary_key=True, index=True)
    origin = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    origin_lat = Column(Float, nullable=False, default=0.0)
    origin_lng = Column(Float, nullable=False, default=0.0)
    dest_lat = Column(Float, nullable=False, default=0.0)
    dest_lng = Column(Float, nullable=False, default=0.0)
    current_lat = Column(Float, nullable=False, default=0.0)
    current_lng = Column(Float, nullable=False, default=0.0)
    status = Column(String, default="In Transit")  # 'In Transit', 'At Hub', 'Out for Delivery', 'Delayed', 'Delivered'
    eta = Column(DateTime, nullable=False)
    actual_delivery = Column(DateTime, nullable=True)
    delay_risk_score = Column(Float, default=0.0)
    carrier_id = Column(String, ForeignKey("carriers.id"), nullable=False)

    carrier = relationship("Carrier", back_populates="shipments")
    returns = relationship("Return", back_populates="original_shipment")
    exceptions = relationship("Exception", back_populates="shipment")

class Return(Base):
    __tablename__ = "returns"

    id = Column(String, primary_key=True, index=True)
    original_shipment_id = Column(String, ForeignKey("shipments.id"), nullable=False)
    reason = Column(String, nullable=False)
    status = Column(String, default="Pending")  # 'Pending', 'Scheduled', 'In Transit', 'Completed'
    pickup_scheduled_at = Column(DateTime, nullable=True)

    original_shipment = relationship("Shipment", back_populates="returns")

class Exception(Base):
    __tablename__ = "exceptions"

    id = Column(String, primary_key=True, index=True)
    shipment_id = Column(String, ForeignKey("shipments.id"), nullable=True) # nullable for vehicle/driver/inventory alerts
    type = Column(String, nullable=False)
    detected_at = Column(DateTime, default=datetime.utcnow)
    resolution = Column(Text, nullable=True)
    status = Column(String, default="Open")

    shipment = relationship("Shipment", back_populates="exceptions")

class CustomerNotification(Base):
    __tablename__ = "customer_notifications"

    id = Column(String, primary_key=True, index=True)
    shipment_id_or_return_id = Column(String, nullable=False)
    message = Column(Text, nullable=False)
    sent_at = Column(DateTime, default=datetime.utcnow)
