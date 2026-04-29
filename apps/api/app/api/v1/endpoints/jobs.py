import uuid
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import schemas
from app.api import deps
from app.models.job import Job as JobModel
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=List[schemas.job.Job])
def read_jobs(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve jobs.
    """
    jobs = db.query(JobModel).offset(skip).limit(limit).all()
    return jobs

@router.post("/", response_model=schemas.job.Job)
def create_job(
    *,
    db: Session = Depends(deps.get_db),
    job_in: schemas.job.JobCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new job.
    """
    job = JobModel(**job_in.model_dump())
    db.add(job)
    db.commit()
    db.refresh(job)
    return job

@router.get("/{id}", response_model=schemas.job.Job)
def read_job(
    *,
    db: Session = Depends(deps.get_db),
    id: uuid.UUID,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get job by ID.
    """
    job = db.query(JobModel).filter(JobModel.id == id).first()
    if not job:
        raise HTTPException(status_code=404, detail="Job not found")
    return job
