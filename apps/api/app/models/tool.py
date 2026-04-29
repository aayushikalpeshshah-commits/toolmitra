import uuid
import enum
from sqlalchemy import Column, String, ForeignKey, Float, Integer, Enum
from sqlalchemy.dialects.postgresql import UUID
from sqlalchemy.orm import relationship

from app.db.base_class import Base, TimestampMixin

class ToolStatusEnum(str, enum.Enum):
    active = "active"
    in_maintenance = "in_maintenance"
    scrapped = "scrapped"

class ToolSideStatusEnum(str, enum.Enum):
    new = "new"
    in_use = "in_use"
    used_ok = "used_ok"
    needs_regrind = "needs_regrind"
    scrapped = "scrapped"

class Tool(Base, TimestampMixin):
    __tablename__ = "tools"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    factory_id = Column(UUID(as_uuid=True), ForeignKey('factories.id'), nullable=False)
    tool_code = Column(String, unique=True, index=True, nullable=False)
    tool_name = Column(String, nullable=False)
    tool_type = Column(String, nullable=False)
    manufacturer = Column(String)
    grade = Column(String)
    
    purchase_cost = Column(Float, default=0.0)
    expected_total_life = Column(Integer, default=0) # e.g. 1000 components total across all sides
    life_unit = Column(String, default="components") # parts, minutes, etc.
    
    status = Column(Enum(ToolStatusEnum), default=ToolStatusEnum.active, nullable=False)
    
    sides = relationship("ToolSide", back_populates="tool")

class ToolSide(Base, TimestampMixin):
    __tablename__ = "tool_sides"

    id = Column(UUID(as_uuid=True), primary_key=True, default=uuid.uuid4)
    tool_id = Column(UUID(as_uuid=True), ForeignKey('tools.id'), nullable=False)
    side_code = Column(String, nullable=False) # e.g. "Edge 1", "A"
    
    max_life_for_side = Column(Integer, default=0)
    remaining_life = Column(Integer, default=0)
    
    side_status = Column(Enum(ToolSideStatusEnum), default=ToolSideStatusEnum.new, nullable=False)
    regrind_count = Column(Integer, default=0)
    
    tool = relationship("Tool", back_populates="sides")
