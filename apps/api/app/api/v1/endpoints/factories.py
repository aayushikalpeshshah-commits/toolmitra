import uuid
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import schemas
from app.api import deps
from app.models.factory import Factory as FactoryModel
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=List[schemas.factory.Factory])
def read_factories(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve factories.
    """
    factories = db.query(FactoryModel).offset(skip).limit(limit).all()
    return factories

@router.post("/", response_model=schemas.factory.Factory)
def create_factory(
    *,
    db: Session = Depends(deps.get_db),
    factory_in: schemas.factory.FactoryCreate,
    current_user: User = Depends(deps.get_current_active_superuser),
) -> Any:
    """
    Create new factory (SuperAdmin only).
    """
    factory = FactoryModel(**factory_in.model_dump())
    db.add(factory)
    db.commit()
    db.refresh(factory)
    return factory

@router.get("/{id}", response_model=schemas.factory.Factory)
def read_factory(
    *,
    db: Session = Depends(deps.get_db),
    id: uuid.UUID,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get factory by ID.
    """
    factory = db.query(FactoryModel).filter(FactoryModel.id == id).first()
    if not factory:
        raise HTTPException(status_code=404, detail="Factory not found")
    return factory
