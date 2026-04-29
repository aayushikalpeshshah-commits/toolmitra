import uuid
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.event import ToolUsageEvent, ToolReturnEvent, UsageStatusEnum, RecommendedActionEnum
from app.models.tool import Tool, ToolSide, ToolSideStatusEnum
from app.models.job import Job
from app.schemas.event import ToolIssueCreate, ToolReturnCreate

def issue_tool(db: Session, issue_data: ToolIssueCreate, issuer_id: uuid.UUID) -> ToolUsageEvent:
    # 1. Verify Tool exists
    tool = db.query(Tool).filter(Tool.id == issue_data.tool_id).first()
    if not tool:
        raise HTTPException(status_code=404, detail="Tool not found")
        
    # 2. Verify ToolSide is usable
    side = db.query(ToolSide).filter(ToolSide.id == issue_data.tool_side_id, ToolSide.tool_id == tool.id).first()
    if not side:
        raise HTTPException(status_code=404, detail="Tool Side not found or does not belong to Tool")
    
    if side.side_status in [ToolSideStatusEnum.scrapped, ToolSideStatusEnum.needs_regrind]:
        raise HTTPException(status_code=400, detail="Tool Side is not in a usable state")
        
    # 3. Verify it's not already actively assigned
    active_usage = db.query(ToolUsageEvent).filter(
        ToolUsageEvent.tool_side_id == side.id,
        ToolUsageEvent.usage_status == UsageStatusEnum.active
    ).first()
    
    if active_usage:
        raise HTTPException(status_code=400, detail="Tool Side is already actively assigned to a job")
        
    # 4. Create usage event
    new_event = ToolUsageEvent(
        tool_id=tool.id,
        tool_side_id=side.id,
        job_id=issue_data.job_id,
        machine_id=issue_data.machine_id,
        issued_by_user_id=issuer_id,
        assigned_to_user_id=issue_data.assigned_to_user_id,
        quantity_planned_for_usage=issue_data.quantity_planned_for_usage,
        started_at=datetime.now(timezone.utc),
        notes=issue_data.notes
    )
    
    # 5. Update Side status
    side.side_status = ToolSideStatusEnum.in_use
    
    db.add(new_event)
    db.commit()
    db.refresh(new_event)
    return new_event

def return_tool(db: Session, return_data: ToolReturnCreate, returner_id: uuid.UUID) -> ToolReturnEvent:
    # 1. Get usage event
    usage = db.query(ToolUsageEvent).filter(
        ToolUsageEvent.id == return_data.usage_event_id,
        ToolUsageEvent.usage_status == UsageStatusEnum.active
    ).first()
    
    if not usage:
        raise HTTPException(status_code=404, detail="Active usage event not found")
        
    # 2. Close usage event
    usage.usage_status = UsageStatusEnum.returned
    usage.ended_at = datetime.now(timezone.utc)
    usage.quantity_completed_for_usage = return_data.quantity_completed_for_usage
    
    # 3. Create return event
    return_event = ToolReturnEvent(
        usage_event_id=usage.id,
        returned_by_user_id=returner_id,
        return_timestamp=datetime.now(timezone.utc),
        operator_feedback=return_data.operator_feedback,
        observed_issue_type=return_data.observed_issue_type,
        manual_condition_label=return_data.manual_condition_label,
        remarks=return_data.remarks,
        recommended_action=RecommendedActionEnum.pending_inspection # Awaiting AI or Supervisor
    )
    
    db.add(return_event)
    db.commit()
    db.refresh(return_event)
    return return_event
