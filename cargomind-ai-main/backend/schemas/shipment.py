from pydantic import BaseModel, ConfigDict
from typing import Optional
from datetime import datetime

class ShipmentBase(BaseModel):
    tracking_number: str
    origin: str
    destination: str
    content_type: str

class ShipmentCreate(ShipmentBase):
    pass

class ShipmentResponse(ShipmentBase):
    id: int
    trust_score: float
    risk_level: str
    is_tampered: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
