import pandas as pd
from typing import List, Dict, Tuple
import uuid
from datetime import datetime

class CSVProcessor:
    """Handle CSV uploads and parse business data"""
    
    REQUIRED_COLUMNS = ['business_name', 'address']
    OPTIONAL_COLUMNS = ['city', 'state', 'zip', 'phone', 'email', 'website', 'industry']
    
    @staticmethod
    def validate_csv(file_path: str) -> Tuple[bool, str]:
        """Validate CSV format and required columns"""
        try:
            df = pd.read_csv(file_path)
            
            # Check for required columns (case-insensitive)
            df.columns = df.columns.str.lower().str.strip()
            
            missing_cols = [col for col in CSVProcessor.REQUIRED_COLUMNS 
                          if col not in df.columns]
            
            if missing_cols:
                return False, f"Missing required columns: {', '.join(missing_cols)}"
            
            if len(df) == 0:
                return False, "CSV file is empty"
            
            return True, f"Valid CSV with {len(df)} businesses"
            
        except Exception as e:
            return False, f"Error reading CSV: {str(e)}"
    
    @staticmethod
    def _clean_value(value):
        """Clean and convert a value to string, handling NaN and numeric types"""
        if pd.isna(value):
            return None
        return str(value).strip() if value is not None else None

    @staticmethod
    def parse_csv(file_path: str) -> List[Dict]:
        """Parse CSV and return list of business dictionaries"""
        df = pd.read_csv(file_path)
        df.columns = df.columns.str.lower().str.strip()
        
        # Generate batch ID for this upload
        batch_id = str(uuid.uuid4())
        
        businesses = []
        for _, row in df.iterrows():
            business = {
                'name': CSVProcessor._clean_value(row.get('business_name')) or '',
                'address': CSVProcessor._clean_value(row.get('address')) or '',
                'city': CSVProcessor._clean_value(row.get('city')),
                'state': CSVProcessor._clean_value(row.get('state')),
                'zip_code': CSVProcessor._clean_value(row.get('zip')),
                'phone': CSVProcessor._clean_value(row.get('phone')),
                'email': CSVProcessor._clean_value(row.get('email')),
                'website': CSVProcessor._clean_value(row.get('website')),
                'industry': CSVProcessor._clean_value(row.get('industry')),
                'upload_batch_id': batch_id,
            }
            businesses.append(business)
        
        return businesses

