"""Password hashing and signed sign-in tokens."""
import hashlib
import hmac
import logging
import os
import secrets
import time

import jwt
from fastapi import Depends, HTTPException, Request
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select

from core.database import get_db
from models.user import User

logger = logging.getLogger(__name__)

TOKEN_LIFETIME_SECONDS = 8 * 60 * 60
MIN_PASSWORD_LENGTH = 10

SECRET_KEY = os.getenv("SECRET_KEY")
if not SECRET_KEY:
    # Fine for local work; with several server processes each would get its own key
    SECRET_KEY = secrets.token_hex(32)
    logger.warning("SECRET_KEY is not set: sign-ins will not survive a restart.")


def _scrypt(password: str, salt: bytes) -> bytes:
    return hashlib.scrypt(password.encode(), salt=salt, n=2**14, r=8, p=1)


def hash_password(password: str) -> str:
    salt = secrets.token_bytes(16)
    return f"{salt.hex()}${_scrypt(password, salt).hex()}"


def verify_password(password: str, stored: str) -> bool:
    salt, expected = stored.split("$")
    return hmac.compare_digest(_scrypt(password, bytes.fromhex(salt)).hex(), expected)


def _password_mark(user: User) -> str:
    # Ties a token to this password, so a reset or re-created account ends old sign-ins
    return user.password_hash[:16]


def create_token(user: User) -> str:
    payload = {"sub": user.username, "pw": _password_mark(user), "exp": int(time.time()) + TOKEN_LIFETIME_SECONDS}
    return jwt.encode(payload, SECRET_KEY, algorithm="HS256")


_bearer = HTTPBearer(auto_error=False)


async def require_user(
    credentials: HTTPAuthorizationCredentials = Depends(_bearer),
    db: AsyncSession = Depends(get_db),
) -> User:
    """The signed-in user, read from the database so role changes apply at once."""
    if credentials:
        try:
            claims = jwt.decode(
                credentials.credentials, SECRET_KEY, algorithms=["HS256"],
                options={"require": ["exp", "sub", "pw"]},
            )
        except jwt.InvalidTokenError:
            claims = None
        if claims:
            user = (await db.execute(select(User).where(User.username == claims["sub"]))).scalars().first()
            if user and claims["pw"] == _password_mark(user):
                return user
    raise HTTPException(status_code=401, detail="Please sign in.")


def require_role(*roles: str):
    def check(user: User = Depends(require_user)) -> User:
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="Your role does not allow this.")
        return user
    return check


def require_role_to_change(request: Request, user: User = Depends(require_user)) -> User:
    """Anyone signed in may read; only admins and inspectors may change things."""
    if request.method not in ("GET", "HEAD") and user.role not in ("admin", "inspector"):
        raise HTTPException(status_code=403, detail="Your role does not allow this.")
    return user
