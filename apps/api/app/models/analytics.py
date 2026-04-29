import uuid
from sqlalchemy import Column, String, ForeignKey, Float, DateTime, Text, JSON
from sqlalchemy.dialects.postgresql import UUID

from app.db.base_class import Base

class WearAnalysis(Base):
    __tablename__ = "wear_analysis"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    return_event_id = Column(UUID(as_uuid=True), ForeignKey('tool_return_events.id'), nullable=False, unique=True)
    
    model_version = Column(String, nullable=True)
    wear_score = Column(Float, nullable=True) # e.g. 0.0 to 1.0 or Vb mm
    wear_category = Column(String, nullable=True) # e.g. "Mild", "Severe"
    confidence_score = Column(Float, nullable=True)
    defect_tags = Column(JSON, nullable=True) # List of strings like ["chipping", "cratering"]
    
    inference_status = Column(String, default="pending")
    inference_timestamp = Column(DateTime(timezone=True), nullable=True)
    raw_output_json = Column(JSON, nullable=True)

class RegrindHistory(Base):
    __tablename__ = "regrind_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tool_side_id = Column(UUID(as_uuid=True), ForeignKey('tool_sides.id'), nullable=False)
    
    regrind_vendor = Column(String)
    regrind_date = Column(DateTime(timezone=True))
    cost = Column(Float, default=0.0)
    life_restored = Column(Float)
    notes = Column(Text, nullable=True)

class ScrapHistory(Base):
    __tablename__ = "scrap_history"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tool_side_id = Column(UUID(as_uuid=True), ForeignKey('tool_sides.id'), nullable=False, unique=True)
    
    scrap_date = Column(DateTime(timezone=True))
    scrap_reason = Column(String)
    residual_value = Column(Float, default=0.0)
    notes = Column(Text, nullable=True)

class CPCAllocation(Base):
    __tablename__ = "cpc_allocations"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    usage_event_id = Column(UUID(as_uuid=True), ForeignKey('tool_usage_events.id'), nullable=False, unique=True)
    job_id = Column(UUID(as_uuid=True), ForeignKey('jobs.id'), nullable=False)
    tool_id = Column(UUID(as_uuid=True), ForeignKey('tools.id'), nullable=False)
    tool_side_id = Column(UUID(as_uuid=True), ForeignKey('tool_sides.id'), nullable=False)
    
    allocated_cost = Column(Float, nullable=False)
    quantity_basis = Column(Float, nullable=False)
    cpc_value = Column(Float, nullable=False)
    
    calculation_method = Column(String, nullable=False) # e.g. "Linear_Qty_Share"
    calculation_timestamp = Column(DateTime(timezone=True))
    audit_json = Column(JSON, nullable=True)
