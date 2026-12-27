"""Read-only database tools the investigator agent can call."""
import json

from anthropic import beta_async_tool
from sqlalchemy.future import select

from core.database import AsyncSessionLocal
from models.inspection import SealInspection
from models.seal_review import SealReview
from models.shipment import Shipment


def _shipment(row: Shipment) -> dict:
    # Trust score and risk columns are left out: nothing measures them yet
    return {
        "tracking_number": row.tracking_number,
        "cargo_type": row.content_type,
        "origin": row.origin,
        "destination": row.destination,
        "registered_at": str(row.created_at),
    }


@beta_async_tool
async def list_shipments() -> str:
    """List the shipments saved in CargoMind, newest first (at most 50)."""
    async with AsyncSessionLocal() as db:
        rows = (await db.execute(select(Shipment).order_by(Shipment.id.desc()).limit(50))).scalars().all()
    return json.dumps([_shipment(r) for r in rows])


@beta_async_tool
async def get_seal_inspections(tracking_number: str) -> str:
    """Get the saved seal photo inspections for one shipment, newest first (at most 5).

    Args:
        tracking_number: The shipment's tracking number, for example SHP-4001.
    """
    async with AsyncSessionLocal() as db:
        rows = (await db.execute(
            select(SealInspection)
            .where(SealInspection.tracking_number == tracking_number.strip().upper())
            .order_by(SealInspection.id.desc())
            .limit(5)
        )).scalars().all()
        reviews = {
            v.inspection_id: {"verdict": v.verdict, "summary": v.summary, "differences": v.differences}
            for v in (await db.execute(
                select(SealReview).where(SealReview.inspection_id.in_([r.id for r in rows]))
            )).scalars()
        }
    return json.dumps([
        {
            "ai_photo_review": reviews.get(r.id),
            "risk_level": r.risk_level,
            "similarity_percent": r.similarity_score,
            "changed_regions_found": r.tampering_detected,
            "explanation": r.ai_explanation,
            "inspected_at_utc": str(r.created_at),
            "sha256": r.report_hash,
        }
        for r in rows
    ])


TOOLS = [list_shipments, get_seal_inspections]
