"""Creates a sign-in account: python create_user.py <username>"""
import asyncio
import getpass
import sys

from sqlalchemy.future import select

from core.database import AsyncSessionLocal, Base, engine
from core.security import MIN_PASSWORD_LENGTH, hash_password
from models.user import User


async def create(username: str, password: str):
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all, tables=[User.__table__])
    async with AsyncSessionLocal() as db:
        if (await db.execute(select(User).where(User.username == username))).scalars().first():
            sys.exit(f"User '{username}' already exists.")
        db.add(User(username=username, password_hash=hash_password(password)))
        await db.commit()
    await engine.dispose()
    print(f"Created user '{username}'.")


if __name__ == "__main__":
    if len(sys.argv) != 2:
        sys.exit("Usage: python create_user.py <username>")
    first = getpass.getpass(f"Password (at least {MIN_PASSWORD_LENGTH} characters): ")
    if len(first) < MIN_PASSWORD_LENGTH:
        sys.exit("Password is too short.")
    if getpass.getpass("Repeat password: ") != first:
        sys.exit("Passwords don't match.")
    asyncio.run(create(sys.argv[1].strip().lower(), first))
