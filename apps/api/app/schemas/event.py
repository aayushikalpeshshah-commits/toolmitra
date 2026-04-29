from typing import Optional, List
import uuid
from datetime import datetime
from pydantic import BaseModel, ConfigDict
from app.models.event import UsageStatusEnum, RecommendedActionEnum

# ---- Tool Issue (Usage Event) ----
class ToolIssueCreate(BaseModel):
    tool_id: uuid.UUID
    tool_side_id: uuid.UUID
    job_id: uuid.UUID
    machine_id: uuid.UUID
    assigned_to_user_id: uuid.UUID
    quantity_planned_for_usage: int
    notes: Optional[str] = None

class ToolUsageEventInDBBase(BaseModel):
    id: uuid.UUID
    tool_id: uuid.UUID
    tool_side_id: uuid.UUID
    job_id: uuid.UUID
    machine_id: uuid.UUID
    issued_by_user_id: uuid.UUID
    assigned_to_user_id: uuid.UUID
    quantity_planned_for_usage: int
    quantity_completed_for_usage: int
    started_at: datetime
    ended_at: Optional[datetime] = None
    usage_status: UsageStatusEnum
    notes: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)

class ToolUsageEvent(ToolUsageEventInDBBase):
    pass

# ---- Tool Return Event ----
class ToolReturnCreate(BaseModel):
    usage_event_id: uuid.UUID
    quantity_completed_for_usage: int
    operator_feedback: Optional[str] = None
    observed_issue_type: Optional[str] = None
    manual_condition_label: Optional[str] = None
    remarks: Optional[str] = None

class ToolReturnEventInDBBase(BaseModel):
    id: uuid.UUID
    usage_event_id: uuid.UUID
    returned_by_user_id: uuid.UUID
    return_timestamp: datetime
    operator_feedback: Optional[str] = None
    observed_issue_type: Optional[str] = None
    manual_condition_label: Optional[str] = None
    image_group_id: uuid.UUID
    recommended_action: RecommendedActionEnum
    
    model_config = ConfigDict(from_attributes=True)

class ToolReturnEvent(ToolReturnEventInDBBase):
    pass
