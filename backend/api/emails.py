from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel
from typing import Optional

from database import get_db
from models.business import Business
from models.email import GeneratedEmail
from services.openai_service import get_openai_service

router = APIRouter(prefix="/api/emails", tags=["emails"])


class EmailUpdate(BaseModel):
    subject: str
    body: str


class EmailResponse(BaseModel):
    id: int
    business_id: int
    subject: str
    body: str
    is_edited: bool
    is_sent: bool
    created_at: str
    updated_at: str

    class Config:
        from_attributes = True


@router.post("/generate/{business_id}")
async def generate_email(business_id: int, db: Session = Depends(get_db)):
    """Generate a new CTV marketing email for a business using OpenAI"""
    
    # Get the business
    business = db.query(Business).filter(Business.id == business_id).first()
    if not business:
        raise HTTPException(status_code=404, detail="Business not found")
    
    # Check if email already exists for this business
    existing_email = db.query(GeneratedEmail).filter(
        GeneratedEmail.business_id == business_id
    ).first()
    
    # Generate email using OpenAI
    try:
        openai_service = get_openai_service()
        email_content = openai_service.generate_ctv_email({
            'name': business.name,
            'industry': business.industry,
            'city': business.city,
            'state': business.state,
            'address': business.address,
            'email': business.email,
            'website': business.website,
        })
    except ValueError as e:
        raise HTTPException(status_code=500, detail=str(e))
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to generate email: {str(e)}")
    
    if existing_email:
        # Update existing email
        existing_email.subject = email_content['subject']
        existing_email.body = email_content['body']
        existing_email.is_edited = False
        db.commit()
        db.refresh(existing_email)
        return {
            "id": existing_email.id,
            "business_id": existing_email.business_id,
            "subject": existing_email.subject,
            "body": existing_email.body,
            "is_edited": existing_email.is_edited,
            "is_sent": existing_email.is_sent,
            "created_at": existing_email.created_at.isoformat(),
            "updated_at": existing_email.updated_at.isoformat(),
        }
    else:
        # Create new email
        new_email = GeneratedEmail(
            business_id=business_id,
            subject=email_content['subject'],
            body=email_content['body'],
        )
        db.add(new_email)
        db.commit()
        db.refresh(new_email)
        return {
            "id": new_email.id,
            "business_id": new_email.business_id,
            "subject": new_email.subject,
            "body": new_email.body,
            "is_edited": new_email.is_edited,
            "is_sent": new_email.is_sent,
            "created_at": new_email.created_at.isoformat(),
            "updated_at": new_email.updated_at.isoformat(),
        }


@router.get("/business/{business_id}")
async def get_email_for_business(business_id: int, db: Session = Depends(get_db)):
    """Get the generated email for a specific business"""
    
    email = db.query(GeneratedEmail).filter(
        GeneratedEmail.business_id == business_id
    ).first()
    
    if not email:
        return None
    
    return {
        "id": email.id,
        "business_id": email.business_id,
        "subject": email.subject,
        "body": email.body,
        "is_edited": email.is_edited,
        "is_sent": email.is_sent,
        "created_at": email.created_at.isoformat(),
        "updated_at": email.updated_at.isoformat(),
    }


@router.put("/{email_id}")
async def update_email(
    email_id: int,
    email_update: EmailUpdate,
    db: Session = Depends(get_db)
):
    """Update an existing email (save edits)"""
    
    email = db.query(GeneratedEmail).filter(GeneratedEmail.id == email_id).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    
    email.subject = email_update.subject
    email.body = email_update.body
    email.is_edited = True
    
    db.commit()
    db.refresh(email)
    
    return {
        "id": email.id,
        "business_id": email.business_id,
        "subject": email.subject,
        "body": email.body,
        "is_edited": email.is_edited,
        "is_sent": email.is_sent,
        "created_at": email.created_at.isoformat(),
        "updated_at": email.updated_at.isoformat(),
    }


@router.delete("/{email_id}")
async def delete_email(email_id: int, db: Session = Depends(get_db)):
    """Delete a generated email"""
    
    email = db.query(GeneratedEmail).filter(GeneratedEmail.id == email_id).first()
    if not email:
        raise HTTPException(status_code=404, detail="Email not found")
    
    db.delete(email)
    db.commit()
    
    return {"message": "Email deleted successfully"}

