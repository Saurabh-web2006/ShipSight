from pydantic import BaseModel, ConfigDict
from typing import Optional, List
from datetime import datetime

class CarrierBase(BaseModel):
    id: str
    name: str
    type: str
    avg_cost: float
    on_time_rate: float
    damage_rate: float

    model_config = ConfigDict(from_attributes=True)

class DriverBase(BaseModel):
    id: str
    name: str
    hours_worked: float
    compliance_status: str

    model_config = ConfigDict(from_attributes=True)

class VehicleBase(BaseModel):
    id: str
    type: str
    capacity: float
    current_location: str
    status: str
    driver_id: Optional[str] = None
    driver: Optional[DriverBase] = None

    model_config = ConfigDict(from_attributes=True)

class WarehouseBase(BaseModel):
    id: str
    location: str
    capacity: int

    model_config = ConfigDict(from_attributes=True)

class InventoryBase(BaseModel):
    id: int
    sku: str
    warehouse_id: str
    quantity: int
    reorder_point: int
    warehouse: Optional[WarehouseBase] = None

    model_config = ConfigDict(from_attributes=True)

class RouteBase(BaseModel):
    id: str
    origin: str
    destination: str
    distance: float
    avg_transit_time: float

    model_config = ConfigDict(from_attributes=True)

class ShipmentBase(BaseModel):
    id: str
    origin: str
    destination: str
    origin_lat: float
    origin_lng: float
    dest_lat: float
    dest_lng: float
    current_lat: float
    current_lng: float
    status: str
    eta: datetime
    actual_delivery: Optional[datetime] = None
    delay_risk_score: float
    carrier_id: str
    carrier: Optional[CarrierBase] = None

    model_config = ConfigDict(from_attributes=True)

class ReturnBase(BaseModel):
    id: str
    original_shipment_id: str
    reason: str
    status: str
    pickup_scheduled_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)

class ExceptionBase(BaseModel):
    id: str
    shipment_id: Optional[str] = None
    type: str
    detected_at: datetime
    resolution: Optional[str] = None
    status: str

    model_config = ConfigDict(from_attributes=True)

class CustomerNotificationBase(BaseModel):
    id: str
    shipment_id_or_return_id: str
    message: str
    sent_at: datetime

    model_config = ConfigDict(from_attributes=True)
