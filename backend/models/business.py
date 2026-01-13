from sqlalchemy import Column, Integer, String, DateTime, JSON, Float
from datetime import datetime
from .base import Base

class Business(Base):
    __tablename__ = "businesses"
    
    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)
    address = Column(String, nullable=False)
    city = Column(String)
    state = Column(String)
    zip_code = Column(String)
    country = Column(String, default="USA")
    
    # Contact info
    email = Column(String)
    phone = Column(String)
    website = Column(String)
    
    # Business details
    industry = Column(String)
    business_type = Column(String)  # retail, restaurant, service, etc.
    estimated_size = Column(String)  # small, medium, large
    
    # Enrichment data (flexible JSON field)
    enrichment_data = Column(JSON, default={})
    
    # HubSpot integration
    hubspot_contact_id = Column(String, nullable=True)
    hubspot_company_id = Column(String, nullable=True)
    
    # Metadata
    created_at = Column(DateTime, default=datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)
    upload_batch_id = Column(String)  # Track which CSV upload this came from
    
    def __repr__(self):
        return f"<Business {self.name} - {self.city}, {self.state}>"
