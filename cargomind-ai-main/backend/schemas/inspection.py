from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, ConfigDict
from schemas.ai import CVComparisonResponse

class SealReviewResponse(BaseModel):
    verdict: str
    summary: str
    differences: List[str]
    model: str

    model_config = ConfigDict(from_attributes=True)

class SealInspectionResponse(CVComparisonResponse):
    id: int
    tracking_number: str
    report_hash: str
    created_at: datetime
    ai_review: Optional[SealReviewResponse] = None
    # Set when a review was asked for but could not be done
    ai_review_error: Optional[str] = None

    model_config = ConfigDict(from_attributes=True)
