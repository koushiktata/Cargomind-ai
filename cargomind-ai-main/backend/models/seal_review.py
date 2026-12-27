from sqlalchemy import Column, Integer, String, DateTime, Text, JSON, ForeignKey
from sqlalchemy.sql import func
from core.database import Base

class SealReview(Base):
    """Claude's reading of the photos, kept beside the measured result, not replacing it."""
    __tablename__ = "seal_reviews"

    id = Column(Integer, primary_key=True)
    inspection_id = Column(Integer, ForeignKey("seal_inspections.id"), unique=True, nullable=False)
    verdict = Column(String, nullable=False)
    summary = Column(Text, nullable=False)
    differences = Column(JSON, nullable=False)
    model = Column(String, nullable=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())
