from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from typing import List

from core.database import get_db
from models.shipment import Shipment
from schemas.shipment import ShipmentCreate, ShipmentResponse

router = APIRouter()

@router.post("/", response_model=ShipmentResponse)
async def create_shipment(shipment: ShipmentCreate, db: AsyncSession = Depends(get_db)):
    # Check if exists
    result = await db.execute(select(Shipment).where(Shipment.tracking_number == shipment.tracking_number))
    existing = result.scalars().first()
    if existing:
        raise HTTPException(status_code=400, detail="Shipment already exists")
    
    new_shipment = Shipment(**shipment.model_dump())
    db.add(new_shipment)
    await db.commit()
    await db.refresh(new_shipment)
    return new_shipment

@router.get("/", response_model=List[ShipmentResponse])
async def list_shipments(skip: int = 0, limit: int = 100, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Shipment).offset(skip).limit(limit))
    return result.scalars().all()

@router.get("/{tracking_number}", response_model=ShipmentResponse)
async def get_shipment(tracking_number: str, db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Shipment).where(Shipment.tracking_number == tracking_number))
    shipment = result.scalars().first()
    if not shipment:
        raise HTTPException(status_code=404, detail="Shipment not found")
    return shipment
