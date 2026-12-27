from pydantic import BaseModel, ConfigDict, Field
from typing import Optional
from datetime import datetime

class ShipmentBase(BaseModel):
    tracking_number: str
    origin: str
    destination: str
    content_type: str

class ShipmentCreate(ShipmentBase):
    # The tracking number is used in URLs, so keep it to safe characters
    tracking_number: str = Field(pattern=r"^[A-Z0-9-]{3,30}$")
    origin: str = Field(min_length=1, max_length=100)
    destination: str = Field(min_length=1, max_length=100)
    content_type: str = Field(min_length=1, max_length=100)

class ShipmentResponse(ShipmentBase):
    id: int
    trust_score: float
    risk_level: str
    is_tampered: bool
    created_at: datetime
    updated_at: Optional[datetime] = None

    model_config = ConfigDict(from_attributes=True)
