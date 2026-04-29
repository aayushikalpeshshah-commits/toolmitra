from typing import Optional
import uuid
from pydantic import BaseModel, ConfigDict

# Shared properties
class FactoryBase(BaseModel):
    name: str
    location: Optional[str] = None

# Properties to receive on factory creation
class FactoryCreate(FactoryBase):
    pass

# Properties to receive on factory update
class FactoryUpdate(FactoryBase):
    name: Optional[str] = None

# Properties shared by models stored in DB
class FactoryInDBBase(FactoryBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

# Properties to return to client
class Factory(FactoryInDBBase):
    pass

# ---- Machine Schemas ----
class MachineBase(BaseModel):
    machine_code: str
    machine_name: str
    process_type: Optional[str] = None
    factory_id: uuid.UUID

class MachineCreate(MachineBase):
    pass

class MachineUpdate(MachineBase):
    machine_code: Optional[str] = None
    machine_name: Optional[str] = None
    factory_id: Optional[uuid.UUID] = None

class MachineInDBBase(MachineBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

class Machine(MachineInDBBase):
    pass
