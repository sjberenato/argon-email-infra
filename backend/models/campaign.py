from sqlalchemy import Column, Integer, String, DateTime, Enum
from datetime import datetime
import enum
from .base import Base

class CampaignStatus(enum.Enum):
    DRAFT = "draft"
    PROCESSING = "processing"
    READY = "ready"
    SENDING = "sending"
    COMPLETED = "completed"
    FAILED = "failed"

class Campaign(Base):
    __tablename__ = "campaigns"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    description = Column(String)
    
    status = Column(Enum(CampaignStatus), default=CampaignStatus.DRAFT)
    
    # Campaign settings
    email_subject_template = Column(String)
    email_body_template = Column(String)
    
    # Stats
    total_businesses = Column(Integer, default=0)
    emails_generated = Column(Integer, default=0)
    emails_sent = Column(Integer, default=0)
    
    # Timestamps
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    scheduled_send_at = Column(DateTime, nullable=True)
    
    def __repr__(self):
        return f"<Campaign {self.name} - {self.status}>"
