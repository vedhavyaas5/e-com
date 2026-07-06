from app.schemas import EmailCampaignRequest, EmailCampaignResponse
from app.services.email_service import generate_email
from fastapi import FastAPI
from app.config import settings
from app.schemas import CampaignRequest, CampaignResponse
from app.services.ai_service import generate_campaign
app = FastAPI(
    title=settings.APP_NAME,
    description="AI-powered Marketing Agent for magbot.ai",
    version=settings.APP_VERSION
)
@app.get("/")
def root():
    return {
        "message": "Welcome to Marketing Agent"
    }
@app.get("/health")
def health():
    return {
        "agent": "marketing-agent",
        "status": "ok",
        "version": settings.APP_VERSION
    }
@app.post("/campaign", response_model=CampaignResponse)
def create_campaign(request: CampaignRequest):

    campaign = generate_campaign(
        request.product_name,
        request.target_audience,
        request.platform
    )
    return CampaignResponse(**campaign)
@app.post("/email-campaign", response_model=EmailCampaignResponse)
def create_email(request: EmailCampaignRequest):
    email = generate_email(
        request.product_name,
        request.target_audience
    )
    return EmailCampaignResponse(**email)