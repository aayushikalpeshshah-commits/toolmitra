import os
import uuid
import shutil
from fastapi import UploadFile
from app.core.config import settings

class StorageService:
    def __init__(self, base_upload_dir: str = "uploads"):
        self.base_dir = base_upload_dir
        if not os.path.exists(self.base_dir):
            os.makedirs(self.base_dir, exist_ok=True)

    async def upload_file(self, file: UploadFile, subfolder: str = "images") -> str:
        """
        Saves an uploaded file locally and returns the relative path.
        For MVP, we save to local disk.
        """
        target_dir = os.path.join(self.base_dir, subfolder)
        os.makedirs(target_dir, exist_ok=True)
        
        file_ext = os.path.splitext(file.filename)[1]
        unique_filename = f"{uuid.uuid4()}{file_ext}"
        
        file_path = os.path.join(target_dir, unique_filename)
        
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
            
        # Return a relative URL path (could be exposed via static files mount)
        return f"/{subfolder}/{unique_filename}"

storage_service = StorageService()
