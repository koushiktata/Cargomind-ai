from sqlalchemy import Column, Integer, String, Float, DateTime, Boolean, ForeignKey, Text, JSON
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from core.database import Base

class Shipment(Base):
    __tablename__ = "shipments"

    id = Column(Integer, primary_key=True, index=True)
    tracking_number = Column(String, unique=True, index=True, nullable=False)
    origin = Column(String, nullable=False)
    destination = Column(String, nullable=False)
    content_type = Column(String)
    
    current_trust_score = Column(Float, default=100.0)
    risk_level = Column(String, default="Low") 
    
    created_at = Column(DateTime(timezone=True), server_default=func.now())
    updated_at = Column(DateTime(timezone=True), onupdate=func.now())

    # Relationships
    images = relationship("CargoImage", back_populates="shipment", cascade="all, delete-orphan")
    seal_comparisons = relationship("SealComparison", back_populates="shipment", uselist=False, cascade="all, delete-orphan")
    invoice_analysis = relationship("InvoiceAnalysis", back_populates="shipment", uselist=False, cascade="all, delete-orphan")
    trust_scores = relationship("TrustScore", back_populates="shipment", cascade="all, delete-orphan")
    alerts = relationship("Alert", back_populates="shipment", cascade="all, delete-orphan")
    replay_events = relationship("ReplayEvent", back_populates="shipment", cascade="all, delete-orphan")
    investigation_report = relationship("InvestigationReport", back_populates="shipment", uselist=False, cascade="all, delete-orphan")

class CargoImage(Base):
    __tablename__ = "cargo_images"
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    image_type = Column(String, index=True) # e.g., 'origin_seal', 'transit_seal', 'destination_seal'
    image_url = Column(String, nullable=False)
    captured_at = Column(DateTime(timezone=True), server_default=func.now())
    
    shipment = relationship("Shipment", back_populates="images")

class SealComparison(Base):
    __tablename__ = "seal_comparisons"
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), unique=True, nullable=False)
    ssim_score = Column(Float, nullable=False)
    tampering_detected = Column(Boolean, default=False)
    diff_image_url = Column(String)
    analyzed_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="seal_comparisons")

class InvoiceAnalysis(Base):
    __tablename__ = "invoice_analysis"
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), unique=True, nullable=False)
    extracted_quantity = Column(Integer)
    supplier_name = Column(String)
    is_forged = Column(Boolean, default=False)
    fraud_probability = Column(Float)
    suspicious_fields = Column(JSON) # Store list of strings
    analyzed_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="invoice_analysis")

class TrustScore(Base):
    __tablename__ = "trust_scores"
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    score = Column(Float, nullable=False)
    recorded_at = Column(DateTime(timezone=True), server_default=func.now(), index=True)
    
    shipment = relationship("Shipment", back_populates="trust_scores")

class Alert(Base):
    __tablename__ = "alerts"
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    alert_type = Column(String, index=True) # e.g., 'VIBRATION', 'ROUTE_DEVIATION'
    severity = Column(String) # 'WARNING', 'CRITICAL'
    message = Column(Text, nullable=False)
    is_resolved = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="alerts")

class ReplayEvent(Base):
    __tablename__ = "replay_events"
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), nullable=False)
    event_type = Column(String)
    description = Column(String)
    latitude = Column(Float)
    longitude = Column(Float)
    vibration_g = Column(Float)
    temperature_c = Column(Float)
    timestamp = Column(DateTime(timezone=True), nullable=False)

    shipment = relationship("Shipment", back_populates="replay_events")

class InvestigationReport(Base):
    __tablename__ = "investigation_reports"
    id = Column(Integer, primary_key=True, index=True)
    shipment_id = Column(Integer, ForeignKey("shipments.id"), unique=True, nullable=False)
    forensic_summary = Column(Text, nullable=False)
    reasoning_points = Column(JSON)
    conclusion = Column(Text)
    generated_at = Column(DateTime(timezone=True), server_default=func.now())

    shipment = relationship("Shipment", back_populates="investigation_report")
