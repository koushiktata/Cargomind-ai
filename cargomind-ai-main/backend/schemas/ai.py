from pydantic import BaseModel
from typing import List, Optional

class AnomalyPrediction(BaseModel):
    is_anomaly: bool
    confidence: float
    detected_factors: List[str]

class TrustScoreResponse(BaseModel):
    tracking_number: str
    trust_score: float
    risk_level: str # Low, Medium, High
    trend: str # Stable, Dropping, Critical

class InvestigationReport(BaseModel):
    tracking_number: str
    forensic_summary: str
    reasoning_points: List[str]
    conclusion: str
    risk_level: str
    blockchain_hash: str

class ExtractedInvoiceData(BaseModel):
    extracted_quantity: int
    supplier_names: List[str]
    monetary_values: List[str]
    raw_text_preview: str

class NLPInvoiceVerificationResponse(BaseModel):
    fraud_probability: float
    suspicious_fields: List[str]
    extracted_data: ExtractedInvoiceData

class CVComparisonResponse(BaseModel):
    similarity_score: float
    tampering_percentage: float
    risk_level: str
    tampering_detected: bool
    ai_explanation: str
    highlighted_image_base64: str

class MLRiskRequest(BaseModel):
    delays_hours: float
    route_changes: int
    vibration_score: float
    temp_spikes: int
    seal_mismatch: float

class MLRiskResponse(BaseModel):
    trust_score: float
    fraud_probability: float
    is_anomaly: bool
    shipment_health_classification: str

class AcousticAnalysisResponse(BaseModel):
    is_threat: bool
    detected_sounds: List[str]
    confidence: float
    ambient_baseline: str
