from sqlalchemy import Column, Integer, String, DateTime, Text, ForeignKey, Boolean
from datetime import datetime
from .base import Base

class GeneratedEmail(Base):
    __tablename__ = "generated_emails"
    
    id = Column(Integer, primary_key=True, index=True)
    business_id = Column(Integer, ForeignKey("businesses.id"), nullable=False)
    
    # Email content
    subject = Column(String, nullable=False)
    body = Column(Text, nullable=False)
    
    # Tracking
    is_edited = Column(Boolean, default=False)
    is_sent = Column(Boolean, default=False)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    
    def __repr__(self):
        return f"<GeneratedEmail {self.id} for Business {self.business_id}>"
