# app/routes/inference.py
from fastapi import APIRouter, HTTPException, Depends, status
from pydantic import BaseModel, Field
from typing import List, Optional
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError
from app.database import get_db
from app.models import (
    Document, CodingCase, AIRecommendation, 
    StatusEnum, CodeTypeEnum
)
from app.nlp.entity_extractor import extract_entities, validate_extracted_entities
from app.nlp.icd_matcher import match_icd
from app.nlp.evidence_highlighter import highlight_evidence, merge_overlapping_ranges
import time
import logging
from datetime import datetime

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

router = APIRouter(prefix="/api/v1", tags=["inference"])

# ============= Request/Response Models =============

class InferRequest(BaseModel):
    document_id: int = Field(..., gt=0, description="ID dokumen yang akan diproses")

class HighlightRange(BaseModel):
    start: int = Field(..., ge=0)
    end: int = Field(..., gt=0)

class AIRecommendationResponse(BaseModel):
    id: int
    code: str
    code_type: str
    description: str
    confidence: float
    evidence: str
    highlight_ranges: List[HighlightRange]
    
    class Config:
        from_attributes = True

class InferenceResponse(BaseModel):
    coding_case_id: int
    document_id: int
    total_recommendations: int
    results: List[AIRecommendationResponse]
    inference_time: float
    status: str

class HealthCheckResponse(BaseModel):
    status: str
    ollama_available: bool
    database_available: bool
    timestamp: str

# ============= Helper Functions =============

def _validate_document(document_id: int, db: Session) -> Document:
    """
    Validate document exists and is ready for processing.
    """
    document = db.query(Document).filter(Document.id == document_id).first()
    
    if not document:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Dokumen dengan ID {document_id} tidak ditemukan"
        )
    
    if document.status != StatusEnum.uploaded:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Dokumen tidak siap diproses. Status: {document.status.value}"
        )
    
    if not document.raw_text or not document.raw_text.strip():
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Dokumen tidak memiliki teks yang dapat diproses"
        )
    
    return document


def _get_or_create_coding_case(document_id: int, db: Session) -> CodingCase:
    """
    Get existing coding case or create new one.
    """
    coding_case = db.query(CodingCase).filter(
        CodingCase.document_id == document_id
    ).first()
    
    if not coding_case:
        coding_case = CodingCase(
            document_id=document_id,
            status=StatusEnum.ai_processing
        )
        db.add(coding_case)
        db.flush()  # Get ID without committing
        logger.info(f"Created new coding case ID: {coding_case.id}")
    else:
        # Check if case is already processed
        if coding_case.status in [StatusEnum.finalized, StatusEnum.ai_completed]:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Kasus sudah diproses. Status: {coding_case.status.value}"
            )
        
        # Update status to processing
        coding_case.status = StatusEnum.ai_processing
        logger.info(f"Reusing existing coding case ID: {coding_case.id}")
    
    return coding_case


def _create_recommendations(
    matched_entities: List[dict], 
    coding_case_id: int,
    raw_text: str,
    db: Session
) -> List[AIRecommendation]:
    """
    Create AI recommendation records in database.
    """
    recommendations = []
    
    for item in matched_entities:
        evidence = item['deskripsi']
        
        # Find all highlights for this evidence
        highlights = highlight_evidence(raw_text, evidence)
        
        if not highlights:
            # If no highlights found, create single recommendation without highlight
            logger.warning(f"No highlights found for evidence: {evidence[:50]}...")
            highlights = [{"start": 0, "end": 0}]
        
        # Merge overlapping ranges
        highlights = merge_overlapping_ranges(highlights)
        
        # Create recommendation for each highlight range
        for h in highlights:
            try:
                # Validate code_type
                code_type_enum = CodeTypeEnum(item['tipe'])
                
                rec = AIRecommendation(
                    coding_case_id=coding_case_id,
                    code=item['code'],
                    code_type=code_type_enum,
                    description=item['description'],
                    confidence=float(item['confidence']),
                    evidence=evidence,
                    highlight_start=h['start'],
                    highlight_end=h['end']
                )
                db.add(rec)
                recommendations.append(rec)
                
            except ValueError as e:
                logger.error(f"Invalid code_type '{item['tipe']}': {e}")
                continue
    
    return recommendations


# ============= API Endpoints =============

@router.post("/infer", response_model=InferenceResponse)
def infer_document(
    request: InferRequest, 
    db: Session = Depends(get_db)
):
    """
    Endpoint utama untuk inferensi AI pada dokumen medis.
    
    Process:
    1. Validate document
    2. Extract entities using LLM
    3. Match to ICD codes
    4. Save recommendations
    5. Return results
    """
    start_time = time.time()
    
    try:
        # Step 1: Validate document
        logger.info(f"Processing document ID: {request.document_id}")
        document = _validate_document(request.document_id, db)
        
        # Step 2: Get or create coding case
        coding_case = _get_or_create_coding_case(request.document_id, db)
        db.commit()  # Commit to ensure coding_case has ID
        
        try:
            # Step 3: Extract entities
            logger.info("Extracting entities from document...")
            entities = extract_entities(document.raw_text)
            
            if not entities:
                raise ValueError("Tidak ada entitas medis yang dapat diekstrak dari dokumen")
            
            # Validate extracted entities
            entities = validate_extracted_entities(entities)
            logger.info(f"Extracted and validated {len(entities)} entities")
            
            # Step 4: Match to ICD codes
            logger.info("Matching entities to ICD codes...")
            matched = match_icd(entities, db)
            
            if not matched:
                raise ValueError("Tidak ada entitas yang dapat dicocokkan dengan kode ICD")
            
            logger.info(f"Matched {len(matched)} entities to ICD codes")
            
            # Step 5: Create recommendations
            logger.info("Creating AI recommendations...")
            recommendations = _create_recommendations(
                matched, 
                coding_case.id,
                document.raw_text,
                db
            )
            
            # Commit all recommendations
            db.commit()
            
            # Refresh to get IDs
            for rec in recommendations:
                db.refresh(rec)
            
            # Step 6: Update status
            coding_case.status = StatusEnum.ai_completed
            coding_case.updated_at = datetime.utcnow()
            db.commit()
            
            # Step 7: Format response
            duration = time.time() - start_time
            
            # Performance warning
            if duration > 10:
                logger.warning(f"Slow inference: {duration:.2f}s for document {request.document_id}")
            
            # Group recommendations by code (merge multiple highlights)
            output_map = {}
            for rec in recommendations:
                key = (rec.code, rec.code_type.value)
                if key not in output_map:
                    output_map[key] = {
                        "id": rec.id,
                        "code": rec.code,
                        "code_type": rec.code_type.value,
                        "description": rec.description,
                        "confidence": float(rec.confidence),
                        "evidence": rec.evidence,
                        "highlight_ranges": []
                    }
                
                output_map[key]["highlight_ranges"].append({
                    "start": rec.highlight_start,
                    "end": rec.highlight_end
                })
            
            output = list(output_map.values())
            
            logger.info(f"Successfully processed document {request.document_id} in {duration:.2f}s")
            
            return InferenceResponse(
                coding_case_id=coding_case.id,
                document_id=document.id,
                total_recommendations=len(output),
                results=output,
                inference_time=round(duration, 2),
                status=coding_case.status.value
            )
        
        except ValueError as e:
            # Business logic errors
            db.rollback()
            coding_case.status = StatusEnum.failed
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
                detail=str(e)
            )
        
        except ConnectionError as e:
            # Ollama service unavailable
            db.rollback()
            coding_case.status = StatusEnum.failed
            db.commit()
            raise HTTPException(
                status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
                detail=f"AI service tidak tersedia: {str(e)}"
            )
    
    except HTTPException:
        raise
    
    except SQLAlchemyError as e:
        db.rollback()
        logger.error(f"Database error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Database error occurred"
        )
    
    except Exception as e:
        db.rollback()
        logger.error(f"Unexpected error: {e}", exc_info=True)
        
        # Try to update status if coding_case exists
        try:
            if 'coding_case' in locals():
                coding_case.status = StatusEnum.failed
                db.commit()
        except:
            pass
        
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"Internal server error: {str(e)}"
        )


@router.get("/health", response_model=HealthCheckResponse)
def health_check(db: Session = Depends(get_db)):
    """
    Health check endpoint untuk monitoring.
    """
    from app.utils.ollama_client import OllamaClient
    
    ollama_status = False
    db_status = False
    
    # Check Ollama
    try:
        client = OllamaClient()
        ollama_status = client.health_check()
    except Exception as e:
        logger.error(f"Ollama health check failed: {e}")
    
    # Check Database
    try:
        db.execute("SELECT 1")
        db_status = True
    except Exception as e:
        logger.error(f"Database health check failed: {e}")
    
    overall_status = "healthy" if (ollama_status and db_status) else "degraded"
    
    return HealthCheckResponse(
        status=overall_status,
        ollama_available=ollama_status,
        database_available=db_status,
        timestamp=datetime.utcnow().isoformat()
    )