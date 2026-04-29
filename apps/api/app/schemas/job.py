from typing import Optional
import uuid
from pydantic import BaseModel, ConfigDict
from app.models.job import JobStatusEnum

class JobBase(BaseModel):
    external_job_code: Optional[str] = None
    project_name: str
    part_name: str
    operation_name: str
    quantity_planned: int = 0
    quantity_completed: int = 0
    status: JobStatusEnum = JobStatusEnum.planned
    factory_id: uuid.UUID
    machine_id: uuid.UUID

class JobCreate(JobBase):
    pass

class JobUpdate(JobBase):
    project_name: Optional[str] = None
    part_name: Optional[str] = None
    operation_name: Optional[str] = None
    status: Optional[JobStatusEnum] = None
    factory_id: Optional[uuid.UUID] = None
    machine_id: Optional[uuid.UUID] = None

class JobInDBBase(JobBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

class Job(JobInDBBase):
    pass
