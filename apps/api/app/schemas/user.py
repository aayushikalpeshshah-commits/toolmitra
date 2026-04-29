from typing import Optional
import uuid
from pydantic import BaseModel, EmailStr, ConfigDict
from app.models.user import RoleEnum

class UserBase(BaseModel):
    email: EmailStr
    full_name: Optional[str] = None
    role: RoleEnum = RoleEnum.operator
    factory_id: Optional[uuid.UUID] = None

class UserCreate(UserBase):
    password: str

class UserUpdate(UserBase):
    password: Optional[str] = None

class UserInDBBase(UserBase):
    id: uuid.UUID
    model_config = ConfigDict(from_attributes=True)

class User(UserInDBBase):
    pass
