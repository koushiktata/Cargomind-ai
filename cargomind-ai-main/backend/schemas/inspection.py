from datetime import datetime
from pydantic import ConfigDict
from schemas.ai import CVComparisonResponse

class SealInspectionResponse(CVComparisonResponse):
    id: int
    tracking_number: str
    report_hash: str
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
