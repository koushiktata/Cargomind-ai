"""
Creates a sign-in account, or changes the role of an existing one:
    python create_user.py <username> --role admin|inspector|viewer
Use this to make the first admin; after that, admins manage users in the app.
"""
import argparse
import asyncio
import getpass
import sys

from sqlalchemy.future import select

from core.database import AsyncSessionLocal, engine
from core.schema import prepare_database
from core.security import MIN_PASSWORD_LENGTH, hash_password
from models.user import ROLES, User


async def save(username: str, role: str, ask_password):
    await prepare_database()
    async with AsyncSessionLocal() as db:
        user = (await db.execute(select(User).where(User.username == username))).scalars().first()
        if user:
            user.role = role
            message = f"'{username}' is now {role}."
        else:
            db.add(User(username=username, password_hash=hash_password(ask_password()), role=role))
            message = f"Created {role} '{username}'."
        await db.commit()
    await engine.dispose()
    print(message)


def _ask_password() -> str:
    first = getpass.getpass(f"Password (at least {MIN_PASSWORD_LENGTH} characters): ")
    if len(first) < MIN_PASSWORD_LENGTH:
        sys.exit("Password is too short.")
    if getpass.getpass("Repeat password: ") != first:
        sys.exit("Passwords don't match.")
    return first


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description="Create a user or change a role.")
    parser.add_argument("username")
    parser.add_argument("--role", choices=ROLES, required=True)
    args = parser.parse_args()
    asyncio.run(save(args.username.strip().lower(), args.role, _ask_password))
