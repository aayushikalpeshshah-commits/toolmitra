import uuid
from typing import Optional, List, Dict, Any
from datetime import datetime
from pydantic import BaseModel, ConfigDict

class WearAnalysisResultBase(BaseModel):
    model_version: Optional[str] = None
    wear_score: Optional[float] = None
    wear_category: Optional[str] = None
    confidence_score: Optional[float] = None
    defect_tags: Optional[List[str]] = None
    inference_status: str

class WearAnalysisResult(WearAnalysisResultBase):
    id: uuid.UUID
    return_event_id: uuid.UUID
    inference_timestamp: Optional[datetime] = None
    model_config = ConfigDict(from_attributes=True)

class CPCAllocationBase(BaseModel):
    usage_event_id: uuid.UUID
    job_id: uuid.UUID
    tool_id: uuid.UUID
    tool_side_id: uuid.UUID
    allocated_cost: float
    quantity_basis: float
    cpc_value: float
    calculation_method: str

class CPCAllocation(CPCAllocationBase):
    id: uuid.UUID
    calculation_timestamp: datetime
    model_config = ConfigDict(from_attributes=True)
