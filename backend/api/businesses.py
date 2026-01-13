from fastapi import APIRouter, UploadFile, File, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
import shutil
import os
from pathlib import Path

from database import get_db
from models.business import Business
from services.csv_processor import CSVProcessor

router = APIRouter(prefix="/api/businesses", tags=["businesses"])

UPLOAD_DIR = Path("uploads")
UPLOAD_DIR.mkdir(exist_ok=True)

@router.post("/upload-csv")
async def upload_csv(
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    """Upload CSV file with business addresses"""
    
    # Save uploaded file
    file_path = UPLOAD_DIR / f"{file.filename}"
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)
    
    # Validate CSV
    is_valid, message = CSVProcessor.validate_csv(str(file_path))
    if not is_valid:
        os.remove(file_path)
        raise HTTPException(status_code=400, detail=message)
    
    # Parse and save businesses
    businesses_data = CSVProcessor.parse_csv(str(file_path))
    
    created_businesses = []
    for biz_data in businesses_data:
        business = Business(**biz_data)
        db.add(business)
        created_businesses.append(business)
    
    db.commit()
    
    # Clean up uploaded file
    os.remove(file_path)
    
    return {
        "message": message,
        "businesses_created": len(created_businesses),
        "batch_id": created_businesses[0].upload_batch_id if created_businesses else None
    }

@router.get("/")
async def list_businesses(
    skip: int = 0,
    limit: int = 100,
    db: Session = Depends(get_db)
):
    """List all businesses"""
    businesses = db.query(Business).offset(skip).limit(limit).all()
    total = db.query(Business).count()
    
    return {
        "total": total,
        "businesses": businesses
    }

@router.get("/{business_id}")
async def get_business(business_id: int, db: Session = Depends(get_db)):
    """Get specific business details"""
    business = db.query(Business).filter(Business.id == business_id).first()
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")
    return business

