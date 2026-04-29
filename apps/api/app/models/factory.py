import uuid
from sqlalchemy import Column, String, ForeignKey
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base, TimestampMixin

class Factory(Base, TimestampMixin):
    __tablename__ = "factories"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    name = Column(String, nullable=False, index=True)
    location = Column(String)

class Machine(Base, TimestampMixin):
    __tablename__ = "machines"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    factory_id = Column(UUID(as_uuid=True), ForeignKey('factories.id'), nullable=False)
    machine_code = Column(String, nullable=False, unique=True, index=True)
    machine_name = Column(String, nullable=False)
    process_type = Column(String)
