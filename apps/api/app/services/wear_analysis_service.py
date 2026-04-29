import uuid
import random
from datetime import datetime, timezone
from sqlalchemy.orm import Session
from fastapi import HTTPException

from app.models.analytics import WearAnalysis
from app.models.event import ToolReturnEvent

class WearAnalysisService:
    def trigger_mock_analysis(self, db: Session, return_event_id: uuid.UUID) -> WearAnalysis:
        # Check if event exists
        return_event = db.query(ToolReturnEvent).filter(ToolReturnEvent.id == return_event_id).first()
        if not return_event:
            raise HTTPException(status_code=404, detail="Return event not found")
            
        # Check if analysis already exists
        existing = db.query(WearAnalysis).filter(WearAnalysis.return_event_id == return_event_id).first()
        if existing:
            return existing
            
        # Mock ML inference logic
        categories = ["Mild", "Moderate", "Severe"]
        tags = ["chipping", "cratering", "flank_wear", "built_up_edge"]
        
        wear_category = random.choice(categories)
        confidence = round(random.uniform(0.70, 0.99), 2)
        score = round(random.uniform(0.1, 0.8), 2) # e.g. Vb wear in mm
        
        num_tags = random.randint(0, 2)
        defect_tags = random.sample(tags, num_tags)
        
        analysis = WearAnalysis(
            return_event_id=return_event_id,
            model_version="mock-v1.0",
            wear_score=score,
            wear_category=wear_category,
            confidence_score=confidence,
            defect_tags=defect_tags,
            inference_status="completed",
            inference_timestamp=datetime.now(timezone.utc),
            raw_output_json={"message": "Mock inference successful"}
        )
        
        db.add(analysis)
        db.commit()
        db.refresh(analysis)
        
        return analysis

wear_analysis_service = WearAnalysisService()
