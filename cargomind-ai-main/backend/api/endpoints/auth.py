import time

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from core.database import get_db
from core.security import create_token, hash_password, require_user, verify_password
from models.user import User

router = APIRouter()

MAX_FAILURES = 5
LOCKOUT_SECONDS = 5 * 60
# Held in memory, so each server process counts on its own
_failures: dict[str, list[float]] = {}

# Checked when the username doesn't exist, so both cases take the same time
_DUMMY_HASH = hash_password("no-such-user")


class LoginRequest(BaseModel):
    username: str = Field(min_length=1, max_length=50)
    password: str = Field(min_length=1, max_length=200)


class LoginResponse(BaseModel):
    token: str
    username: str
    role: str


class Me(BaseModel):
    username: str
    role: str


@router.post("/login", response_model=LoginResponse)
async def login(request: LoginRequest, db: AsyncSession = Depends(get_db)):
    username = request.username.strip().lower()
    now = time.monotonic()
    recent = [t for t in _failures.get(username, []) if now - t < LOCKOUT_SECONDS]
    if len(recent) >= MAX_FAILURES:
        raise HTTPException(status_code=429, detail="Too many attempts. Try again in a few minutes.")

    user = (await db.execute(select(User).where(User.username == username))).scalars().first()
    valid = verify_password(request.password, user.password_hash if user else _DUMMY_HASH)
    if not user or not valid:
        _failures[username] = recent + [now]
        raise HTTPException(status_code=401, detail="Wrong username or password.")

    _failures.pop(username, None)
    return LoginResponse(token=create_token(user), username=username, role=user.role)


@router.get("/me", response_model=Me)
async def me(user: User = Depends(require_user)):
    return Me(username=user.username, role=user.role)
