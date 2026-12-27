from fastapi import APIRouter, Depends
from api.endpoints import shipments, ai_analysis, inspections, agent, auth, stats
from core.security import require_user

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

# Everything else needs a signed-in user
protected = [Depends(require_user)]
api_router.include_router(shipments.router, prefix="/shipments", tags=["shipments"], dependencies=protected)
api_router.include_router(ai_analysis.router, prefix="/ai", tags=["ai_analysis"], dependencies=protected)
api_router.include_router(inspections.router, prefix="/inspections", tags=["inspections"], dependencies=protected)
api_router.include_router(agent.router, prefix="/agent", tags=["agent"], dependencies=protected)
api_router.include_router(stats.router, prefix="/stats", tags=["stats"], dependencies=protected)
