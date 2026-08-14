from fastapi import APIRouter
from api.endpoints import shipments, ai_analysis

api_router = APIRouter()

api_router.include_router(shipments.router, prefix="/shipments", tags=["shipments"])
api_router.include_router(ai_analysis.router, prefix="/ai", tags=["ai_analysis"])
