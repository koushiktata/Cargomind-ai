from collections import Counter
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from core.database import get_db
from models.inspection import SealInspection
from models.shipment import Shipment

router = APIRouter()

CHART_DAYS = 14

@router.get("/")
async def dashboard_stats(db: AsyncSession = Depends(get_db)):
    """Dashboard figures, all counted from saved records. Dates are UTC."""
    shipments = (await db.execute(select(func.count(Shipment.id)))).scalar_one()
    # Leave the image column out: it is large and not needed here
    rows = (await db.execute(
        select(SealInspection.tracking_number, SealInspection.risk_level, SealInspection.created_at)
        .order_by(SealInspection.id)
    )).all()

    # Later rows overwrite earlier ones, leaving each shipment's newest result
    latest = {tracking: risk for tracking, risk, _ in rows}
    today = datetime.now(timezone.utc).date()
    per_day = Counter((created.date(), risk) for _, risk, created in rows)
    days = [today - timedelta(days=n) for n in range(CHART_DAYS - 1, -1, -1)]

    return {
        "shipments_registered": shipments,
        "inspections_run": len(rows),
        "shipments_inspected": len(latest),
        "latest_risk_counts": {level: list(latest.values()).count(level) for level in ("LOW", "MEDIUM", "HIGH")},
        "latest_risk": latest,
        "daily": [
            {"date": day.isoformat(), **{level: per_day[(day, level)] for level in ("LOW", "MEDIUM", "HIGH")}}
            for day in days
        ],
    }
