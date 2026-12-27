from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from sqlalchemy.sql import func
from core.database import Base

class SealInspection(Base):
    __tablename__ = "seal_inspections"

    id = Column(Integer, primary_key=True, index=True)
    # Not a foreign key: the demo shipments exist only in the frontend for now
    tracking_number = Column(String, index=True, nullable=False)
    similarity_score = Column(Float, nullable=False)
    tampering_percentage = Column(Float, nullable=False)
    risk_level = Column(String, nullable=False)
    tampering_detected = Column(Boolean, nullable=False)
    ai_explanation = Column(Text, nullable=False)
    highlighted_image_base64 = Column(Text, nullable=False)
    report_hash = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
