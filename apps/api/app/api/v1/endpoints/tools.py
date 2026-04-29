import uuid
from typing import Any, List
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app import schemas
from app.api import deps
from app.models.tool import Tool as ToolModel
from app.models.user import User

router = APIRouter()

@router.get("/", response_model=List[schemas.tool.Tool])
def read_tools(
    db: Session = Depends(deps.get_db),
    skip: int = 0,
    limit: int = 100,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Retrieve tools.
    """
    tools = db.query(ToolModel).offset(skip).limit(limit).all()
    return tools

@router.post("/", response_model=schemas.tool.Tool)
def create_tool(
    *,
    db: Session = Depends(deps.get_db),
    tool_in: schemas.tool.ToolCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Create new tool.
    """
    tool = ToolModel(**tool_in.model_dump())
    db.add(tool)
    db.commit()
    db.refresh(tool)
    return tool

@router.get("/{id}", response_model=schemas.tool.Tool)
def read_tool(
    *,
    db: Session = Depends(deps.get_db),
    id: uuid.UUID,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Get tool by ID.
    """
    tool = db.query(ToolModel).filter(ToolModel.id == id).first()
    if not tool:
        raise HTTPException(status_code=404, detail="Tool not found")
    return tool
