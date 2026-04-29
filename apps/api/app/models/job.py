import uuid
import enum
from sqlalchemy import Column, String, ForeignKey, Integer, Enum
from sqlalchemy.dialects.postgresql import UUID

from app.db.base_class import Base, TimestampMixin

class JobStatusEnum(str, enum.Enum):
    planned = "planned"
    active = "active"
    completed = "completed"
    cancelled = "cancelled"

class Job(Base, TimestampMixin):
    __tablename__ = "jobs"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    factory_id = Column(UUID(as_uuid=True), ForeignKey('factories.id'), nullable=False)
    external_job_code = Column(String, index=True)
    project_name = Column(String, nullable=False)
    part_name = Column(String, nullable=False)
    operation_name = Column(String, nullable=False)
    machine_id = Column(UUID(as_uuid=True), ForeignKey('machines.id'), nullable=False)
    
    quantity_planned = Column(Integer, default=0)
    quantity_completed = Column(Integer, default=0)
    
    status = Column(Enum(JobStatusEnum), default=JobStatusEnum.planned, nullable=False)
