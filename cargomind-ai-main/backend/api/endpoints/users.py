"""User management. The router only lets admins in."""
from typing import Literal

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from core.database import get_db
from core.security import MIN_PASSWORD_LENGTH, hash_password, require_user
from models.user import User

router = APIRouter()

Role = Literal["admin", "inspector", "viewer"]


class UserOut(BaseModel):
    username: str
    role: str


class NewUser(BaseModel):
    username: str = Field(pattern=r"^[a-z0-9._-]{3,30}$")
    password: str = Field(min_length=MIN_PASSWORD_LENGTH, max_length=200)
    role: Role = "viewer"


class RoleChange(BaseModel):
    role: Role


async def _find(db: AsyncSession, username: str):
    return (await db.execute(select(User).where(User.username == username))).scalars().first()


async def _other_user(db: AsyncSession, username: str, me: User) -> User:
    # Admins can't change themselves, so at least one admin always remains
    if username == me.username:
        raise HTTPException(status_code=400, detail="You can't change or remove your own account.")
    user = await _find(db, username)
    if not user:
        raise HTTPException(status_code=404, detail="No such user.")
    return user


@router.get("/", response_model=list[UserOut])
async def list_users(db: AsyncSession = Depends(get_db)):
    rows = (await db.execute(select(User).order_by(User.username))).scalars().all()
    return [UserOut(username=u.username, role=u.role) for u in rows]


@router.post("/", response_model=UserOut, status_code=201)
async def create_user(new: NewUser, db: AsyncSession = Depends(get_db)):
    if await _find(db, new.username):
        raise HTTPException(status_code=400, detail="That username is taken.")
    db.add(User(username=new.username, password_hash=hash_password(new.password), role=new.role))
    await db.commit()
    return UserOut(username=new.username, role=new.role)


@router.patch("/{username}", response_model=UserOut)
async def change_role(username: str, change: RoleChange, db: AsyncSession = Depends(get_db), me: User = Depends(require_user)):
    user = await _other_user(db, username, me)
    user.role = change.role
    await db.commit()
    return UserOut(username=username, role=change.role)


@router.delete("/{username}", status_code=204)
async def delete_user(username: str, db: AsyncSession = Depends(get_db), me: User = Depends(require_user)):
    await db.delete(await _other_user(db, username, me))
    await db.commit()
