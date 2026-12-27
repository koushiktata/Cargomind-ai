from fastapi import APIRouter, Depends
from api.endpoints import shipments, ai_analysis, inspections, agent, auth, stats, users
from core.security import require_role, require_role_to_change, require_user

api_router = APIRouter()
api_router.include_router(auth.router, prefix="/auth", tags=["auth"])

# Reading is open to every signed-in user; changing data needs inspector or admin
read_write = [Depends(require_role_to_change)]
api_router.include_router(shipments.router, prefix="/shipments", tags=["shipments"], dependencies=read_write)
api_router.include_router(ai_analysis.router, prefix="/ai", tags=["ai_analysis"], dependencies=read_write)
api_router.include_router(inspections.router, prefix="/inspections", tags=["inspections"], dependencies=read_write)
api_router.include_router(stats.router, prefix="/stats", tags=["stats"], dependencies=[Depends(require_user)])
# The agent costs money on every question
api_router.include_router(agent.router, prefix="/agent", tags=["agent"], dependencies=[Depends(require_role("admin", "inspector"))])
api_router.include_router(users.router, prefix="/users", tags=["users"], dependencies=[Depends(require_role("admin"))])
