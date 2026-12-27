from sqlalchemy import Column, Integer, String, DateTime
from sqlalchemy.sql import func
from core.database import Base

# admin: everything, including users. inspector: registers and inspects shipments.
# viewer: reads only.
ROLES = ("admin", "inspector", "viewer")


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True)
    username = Column(String, unique=True, index=True, nullable=False)
    password_hash = Column(String, nullable=False)
    role = Column(String, nullable=False, default="viewer", server_default="viewer")
    created_at = Column(DateTime(timezone=True), server_default=func.now())
