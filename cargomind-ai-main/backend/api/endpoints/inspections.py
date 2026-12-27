import hashlib
import json

from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from fastapi.concurrency import run_in_threadpool
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from core.database import get_db
from models.inspection import SealInspection
from models.seal_review import SealReview
from schemas.inspection import SealInspectionResponse, SealReviewResponse
from services import seal_review
from services.cv_engine import cv_engine

router = APIRouter()

MAX_IMAGE_BYTES = 10 * 1024 * 1024

async def _read_image(upload: UploadFile) -> bytes:
    data = await upload.read(MAX_IMAGE_BYTES + 1)
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=413, detail="Each photo must be 10 MB or smaller.")
    return data

@router.post("/{tracking_number}", response_model=SealInspectionResponse)
async def create_inspection(
    tracking_number: str,
    original_image: UploadFile = File(...),
    current_image: UploadFile = File(...),
    ai_review: bool = Form(False),
    db: AsyncSession = Depends(get_db),
):
    original = await _read_image(original_image)
    current = await _read_image(current_image)
    try:
        result = await run_in_threadpool(cv_engine.analyze_shipment_images, original, current)
    except ValueError as e:
        raise HTTPException(status_code=400, detail=str(e))

    # Fingerprint of the inputs and verdict, so later edits can be detected
    fingerprint = json.dumps({
        "tracking_number": tracking_number,
        "original_sha256": hashlib.sha256(original).hexdigest(),
        "current_sha256": hashlib.sha256(current).hexdigest(),
        "similarity_score": result["similarity_score"],
        "risk_level": result["risk_level"],
    }, sort_keys=True)

    inspection = SealInspection(
        tracking_number=tracking_number,
        report_hash=hashlib.sha256(fingerprint.encode()).hexdigest(),
        **result,
    )
    db.add(inspection)
    await db.commit()
    await db.refresh(inspection)
    response = SealInspectionResponse.model_validate(inspection)
    if not ai_review:
        return response

    # The measured result is already saved, so a failed review loses nothing
    try:
        review = SealReview(inspection_id=inspection.id, **await seal_review.review(original, current))
    except seal_review.ReviewUnavailable as e:
        response.ai_review_error = str(e)
        return response
    db.add(review)
    await db.commit()
    response.ai_review = SealReviewResponse.model_validate(review)
    return response

@router.get("/{tracking_number}", response_model=SealInspectionResponse)
async def get_latest_inspection(tracking_number: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(
        select(SealInspection)
        .where(SealInspection.tracking_number == tracking_number)
        .order_by(SealInspection.id.desc())
        .limit(1)
    )
    inspection = result.scalars().first()
    if not inspection:
        raise HTTPException(status_code=404, detail="No inspection yet")
    response = SealInspectionResponse.model_validate(inspection)
    review = (await db.execute(select(SealReview).where(SealReview.inspection_id == inspection.id))).scalars().first()
    if review:
        response.ai_review = SealReviewResponse.model_validate(review)
    return response
