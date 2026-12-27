import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager

from core.database import engine, Base
from api.router import api_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize DB tables on startup
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield

app = FastAPI(
    title="CargoMind AI API",
    description="Backend services for AI Behavioral Forensics System",
    version="0.1.0",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    # Comma-separated list of the sites allowed to call this API
    allow_origins=[o.strip().rstrip("/") for o in os.getenv("FRONTEND_URL", "http://localhost:5173,http://localhost:5174").split(",")],
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/")
def health_check():
    return {"status": "healthy", "service": "CargoMind AI Backend"}
