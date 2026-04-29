import enum
from sqlalchemy import Column, String, ForeignKey, Enum
from sqlalchemy.dialects.postgresql import UUID
import uuid

from app.db.base_class import Base, TimestampMixin

class RoleEnum(str, enum.Enum):
    super_admin = "super_admin"
    factory_admin = "factory_admin"
    supervisor = "supervisor"
    operator = "operator"
    auditor = "auditor"

class User(Base, TimestampMixin):
    __tablename__ = "users"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    full_name = Column(String, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(Enum(RoleEnum), default=RoleEnum.operator, nullable=False)
    factory_id = Column(UUID(as_uuid=True), ForeignKey('factories.id'), nullable=True) # Null for super_admin
