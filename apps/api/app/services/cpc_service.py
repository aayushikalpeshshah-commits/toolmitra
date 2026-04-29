import uuid
from typing import List
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.analytics import CPCAllocation
from app.models.event import ToolUsageEvent, UsageStatusEnum
from app.models.tool import Tool

class CPCService:
    def calculate_cpc_for_usage(self, db: Session, usage_event_id: uuid.UUID) -> CPCAllocation:
        usage = db.query(ToolUsageEvent).filter(ToolUsageEvent.id == usage_event_id).first()
        if not usage:
            raise HTTPException(status_code=404, detail="Usage event not found")
            
        if usage.usage_status != UsageStatusEnum.returned:
            raise HTTPException(status_code=400, detail="Cannot calculate CPC until tool is returned")
            
        existing_cpc = db.query(CPCAllocation).filter(CPCAllocation.usage_event_id == usage_event_id).first()
        if existing_cpc:
            return existing_cpc
            
        tool = db.query(Tool).filter(Tool.id == usage.tool_id).first()
        
        # Simple Linear CPC Logic
        # Total cost = tool.purchase_cost
        # Cost per component = Total Cost / expected_total_life
        # Allocated Cost = Cost per component * quantity_completed
        
        qty = usage.quantity_completed_for_usage
        if tool.expected_total_life <= 0:
            cpc_value = 0.0
        else:
            cpc_value = tool.purchase_cost / float(tool.expected_total_life)
            
        allocated_cost = cpc_value * qty
        
        allocation = CPCAllocation(
            usage_event_id=usage.id,
            job_id=usage.job_id,
            tool_id=usage.tool_id,
            tool_side_id=usage.tool_side_id,
            allocated_cost=allocated_cost,
            quantity_basis=float(qty),
            cpc_value=cpc_value,
            calculation_method="Linear_Expected_Life",
            calculation_timestamp=datetime.now(timezone.utc),
            audit_json={"purchase_cost": tool.purchase_cost, "expected_life": tool.expected_total_life}
        )
        
        db.add(allocation)
        db.commit()
        db.refresh(allocation)
        
        return allocation

cpc_service = CPCService()
