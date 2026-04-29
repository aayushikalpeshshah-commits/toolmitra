import uuid
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import schemas
from app.api import deps
from app.models.user import User
from app.services.wear_analysis_service import wear_analysis_service
from app.services.cpc_service import cpc_service
from app.models.analytics import WearAnalysis, CPCAllocation

router = APIRouter()

@router.post("/analyze-wear/{return_event_id}", response_model=schemas.analytics.WearAnalysisResult)
def run_wear_analysis(
    return_event_id: uuid.UUID,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    """
    Trigger AI model to analyze uploaded images for a return event.
    (Currently mocked).
    """
    return wear_analysis_service.trigger_mock_analysis(db, return_event_id)

@router.post("/calculate-cpc/{usage_event_id}", response_model=schemas.analytics.CPCAllocation)
def calculate_event_cpc(
    usage_event_id: uuid.UUID,
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    """
    Calculate Cost Per Component (CPC) allocation for a completed usage event.
    """
    return cpc_service.calculate_cpc_for_usage(db, usage_event_id)

@router.get("/cpc", response_model=List[schemas.analytics.CPCAllocation])
def list_cpc_allocations(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.get_current_user)
) -> Any:
    allocations = db.query(CPCAllocation).offset(skip).limit(limit).all()
    return allocations
