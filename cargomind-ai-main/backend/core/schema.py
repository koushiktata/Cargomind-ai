from sqlalchemy import inspect, text

from core.database import Base, engine
from models.seal_review import SealReview  # noqa: F401  (registers the table)
from models.user import User  # noqa: F401


def _add_role_column(conn):
    # create_all does not change existing tables, and older ones have no role
    if "role" not in [c["name"] for c in inspect(conn).get_columns("users")]:
        conn.execute(text("ALTER TABLE users ADD COLUMN role VARCHAR NOT NULL DEFAULT 'viewer'"))


async def prepare_database():
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
        await conn.run_sync(_add_role_column)
