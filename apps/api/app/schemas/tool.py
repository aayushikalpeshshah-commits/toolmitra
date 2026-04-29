from typing import Optional
import uuid
from pydantic import BaseModel, ConfigDict
from app.models.tool import ToolStatusEnum, ToolSideStatusEnum

# ---- Tool Schemas ----
class ToolBase(BaseModel):
    tool_code: str
    tool_name: str
    tool_type: str
    manufacturer: Optional[str] = None
    grade: Optional[str] = None
    purchase_cost: float = 0.0
    expected_total_life: int = 0
    life_unit: str = "components"
    status: ToolStatusEnum = ToolStatusEnum.active
    factory_id: uuid.UUID

class ToolCreate(ToolBase):
    pass

class ToolUpdate(ToolBase):
    tool_code: Optional[str] = None
    tool_name: Optional[str] = None
    tool_type: Optional[str] = None
    status: Optional[ToolStatusEnum] = None
    factory_id: Optional[uuid.UUID] = None

class ToolInDBBase(ToolBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

class Tool(ToolInDBBase):
    pass

# ---- ToolSide Schemas ----
class ToolSideBase(BaseModel):
    side_code: str
    max_life_for_side: int = 0
    remaining_life: int = 0
    side_status: ToolSideStatusEnum = ToolSideStatusEnum.new
    tool_id: uuid.UUID

class ToolSideCreate(ToolSideBase):
    pass

class ToolSideUpdate(ToolSideBase):
    side_code: Optional[str] = None
    side_status: Optional[ToolSideStatusEnum] = None
    remaining_life: Optional[int] = None
    tool_id: Optional[uuid.UUID] = None

class ToolSideInDBBase(ToolSideBase):
    id: uuid.UUID
    regrind_count: int
    model_config = ConfigDict(from_attributes=True)

class ToolSide(ToolSideInDBBase):
    pass
