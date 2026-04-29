import uuid
import enum
from sqlalchemy import Column, String, ForeignKey, Integer, Enum, DateTime, Text
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base

class UsageStatusEnum(str, enum.Enum):
    active = "active"
    returned = "returned"

class RecommendedActionEnum(str, enum.Enum):
    reuse = "reuse"
    regrind = "regrind"
    scrap = "scrap"
    pending_inspection = "pending_inspection"

class ToolUsageEvent(Base):
    __tablename__ = "tool_usage_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tool_id = Column(UUID(as_uuid=True), ForeignKey('tools.id'), nullable=False)
    tool_side_id = Column(UUID(as_uuid=True), ForeignKey('tool_sides.id'), nullable=False)
    job_id = Column(UUID(as_uuid=True), ForeignKey('jobs.id'), nullable=False)
    machine_id = Column(UUID(as_uuid=True), ForeignKey('machines.id'), nullable=False)
    
    issued_by_user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=False)
    assigned_to_user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=False)
    
    quantity_planned_for_usage = Column(Integer, default=0)
    quantity_completed_for_usage = Column(Integer, default=0)
    
    started_at = Column(DateTime(timezone=True), nullable=False)
    ended_at = Column(DateTime(timezone=True), nullable=True)
    
    usage_status = Column(Enum(UsageStatusEnum), default=UsageStatusEnum.active, nullable=False)
    notes = Column(Text, nullable=True)

class ToolReturnEvent(Base):
    __tablename__ = "tool_return_events"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    usage_event_id = Column(UUID(as_uuid=True), ForeignKey('tool_usage_events.id'), nullable=False, unique=True)
    returned_by_user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=False)
    
    return_timestamp = Column(DateTime(timezone=True), nullable=False)
    operator_feedback = Column(Text, nullable=True)
    observed_issue_type = Column(String, nullable=True) # e.g. chatter, breakage, normal wear
    manual_condition_label = Column(String, nullable=True)
    
    image_group_id = Column(UUID(as_uuid=True), default=uuid.uuid4) # Used to group multiple images
    
    recommended_action = Column(Enum(RecommendedActionEnum), default=RecommendedActionEnum.pending_inspection)
    approved_action = Column(Enum(RecommendedActionEnum), nullable=True)
    approved_by_user_id = Column(UUID(as_uuid=True), ForeignKey('users.id'), nullable=True)
    approval_timestamp = Column(DateTime(timezone=True), nullable=True)
    
    remarks = Column(Text, nullable=True)

class UploadedImage(Base):
    __tablename__ = "uploaded_images"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    return_event_id = Column(UUID(as_uuid=True), ForeignKey('tool_return_events.id'), nullable=True)
    file_url = Column(String, nullable=False)
    file_path = Column(String, nullable=False) # Internal path
    mime_type = Column(String)
    image_type = Column(String) # e.g. "top_face", "flank"
    uploaded_at = Column(DateTime(timezone=True))
