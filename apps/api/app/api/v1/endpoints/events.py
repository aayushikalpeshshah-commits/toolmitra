import uuid
from typing import Any, List
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session

from app import schemas
from app.api import deps
from app.models.user import User
from app.models.event import UploadedImage
from app.services import tool_event_service
from app.core.storage import storage_service
from datetime import datetime, timezone

router = APIRouter()

@router.post("/issue", response_model=schemas.event.ToolUsageEvent)
def issue_tool_side(
    *,
    db: Session = Depends(deps.get_db),
    issue_data: schemas.event.ToolIssueCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Issue a specific tool side to a job and machine.
    """
    return tool_event_service.issue_tool(db=db, issue_data=issue_data, issuer_id=current_user.id)

@router.post("/return", response_model=schemas.event.ToolReturnEvent)
def return_tool_side(
    *,
    db: Session = Depends(deps.get_db),
    return_data: schemas.event.ToolReturnCreate,
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Return a tool side (completes an active usage event).
    """
    return tool_event_service.return_tool(db=db, return_data=return_data, returner_id=current_user.id)

@router.post("/return/{return_event_id}/upload-image")
async def upload_return_image(
    return_event_id: uuid.UUID,
    file: UploadFile = File(...),
    image_type: str = Form("general"),
    db: Session = Depends(deps.get_db),
    current_user: User = Depends(deps.get_current_user),
) -> Any:
    """
    Upload an image associated with a return event.
    """
    # Verify return event exists
    from app.models.event import ToolReturnEvent
    event = db.query(ToolReturnEvent).filter(ToolReturnEvent.id == return_event_id).first()
    if not event:
        raise HTTPException(status_code=404, detail="Return event not found")
        
    path = await storage_service.upload_file(file)
    
    img = UploadedImage(
        return_event_id=event.id,
        file_url=path,
        file_path=path,
        mime_type=file.content_type,
        image_type=image_type,
        uploaded_at=datetime.now(timezone.utc)
    )
    db.add(img)
    db.commit()
    db.refresh(img)
    
    return {"id": img.id, "url": img.file_url}
