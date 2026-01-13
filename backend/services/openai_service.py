import os
from openai import OpenAI
from dotenv import load_dotenv
from typing import Dict, Optional

load_dotenv()

class OpenAIService:
    """Service for generating personalized CTV marketing emails using OpenAI"""
    
    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")
        if not api_key:
            raise ValueError("OPENAI_API_KEY environment variable is not set")
        self.client = OpenAI(api_key=api_key)
    
    def generate_ctv_email(self, business: Dict) -> Dict[str, str]:
        """
        Generate a personalized CTV marketing email for a business.
        
        Args:
            business: Dictionary containing business information
            
        Returns:
            Dictionary with 'subject' and 'body' keys
        """
        business_name = business.get('name', 'Your Business')
        industry = business.get('industry', 'local business')
        city = business.get('city', '')
        state = business.get('state', '')
        location = f"{city}, {state}" if city and state else "your area"
        
        prompt = f"""You are an expert marketing copywriter specializing in Connected TV (CTV) advertising for local businesses.

Write a personalized, compelling marketing email to {business_name}, a {industry} in {location}, explaining the benefits of adding CTV advertising to their marketing strategy.

The email should:
1. Be personalized to their specific business type and location
2. Highlight 3-4 key benefits of CTV advertising (targeted reach, measurable results, premium inventory, cost-effectiveness vs traditional TV)
3. Include relevant statistics or data points about CTV effectiveness
4. Have a clear call-to-action
5. Be professional but conversational in tone
6. Be concise (under 250 words for the body)

Format your response exactly like this:
SUBJECT: [Your subject line here]
BODY:
[Your email body here]

Do not include any other text outside of this format."""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "You are an expert marketing copywriter who creates compelling, personalized emails about Connected TV advertising benefits for local businesses."
                    },
                    {
                        "role": "user",
                        "content": prompt
                    }
                ],
                temperature=0.7,
                max_tokens=500
            )
            
            # Parse the response
            content = response.choices[0].message.content.strip()
            return self._parse_email_response(content)
            
        except Exception as e:
            # Return a fallback template if API fails
            return self._get_fallback_email(business_name, industry, location)
    
    def _parse_email_response(self, content: str) -> Dict[str, str]:
        """Parse the OpenAI response into subject and body"""
        lines = content.split('\n')
        subject = ""
        body_lines = []
        in_body = False
        
        for line in lines:
            if line.startswith('SUBJECT:'):
                subject = line.replace('SUBJECT:', '').strip()
            elif line.startswith('BODY:'):
                in_body = True
            elif in_body:
                body_lines.append(line)
        
        body = '\n'.join(body_lines).strip()
        
        # Fallback if parsing fails
        if not subject or not body:
            return {
                "subject": "Transform Your Marketing with Connected TV Advertising",
                "body": content
            }
        
        return {
            "subject": subject,
            "body": body
        }
    
    def _get_fallback_email(self, business_name: str, industry: str, location: str) -> Dict[str, str]:
        """Return a fallback template if OpenAI API fails"""
        return {
            "subject": f"Unlock New Customers for {business_name} with Connected TV",
            "body": f"""Hi there,

I wanted to reach out because I believe {business_name} could significantly benefit from Connected TV (CTV) advertising.

As a {industry} in {location}, you have a unique opportunity to reach your ideal customers right in their living rooms—without the massive costs of traditional TV advertising.

Here's why CTV is perfect for local businesses like yours:

• **Precision Targeting**: Reach viewers based on location, interests, and demographics—no wasted impressions
• **Measurable Results**: Track exactly how many people see your ads and take action
• **Premium Placement**: Your ads appear on major streaming platforms like Hulu, Roku, and more
• **Budget-Friendly**: Start with any budget and scale as you see results

Studies show that CTV ads have a 98% completion rate and drive 3x higher brand recall compared to traditional digital ads.

I'd love to show you how we can put your business in front of thousands of potential customers in {location}.

Would you be open to a quick 15-minute call this week?

Best regards,
The Argon Team"""
        }


# Singleton instance
_openai_service: Optional[OpenAIService] = None

def get_openai_service() -> OpenAIService:
    """Get or create the OpenAI service singleton"""
    global _openai_service
    if _openai_service is None:
        _openai_service = OpenAIService()
    return _openai_service

