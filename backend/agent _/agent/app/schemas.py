from pydantic import BaseModel


class CampaignRequest(BaseModel):
    product_name: str
    target_audience: str
    platform: str


class CampaignResponse(BaseModel):
    campaign_title: str
    tagline: str
    description: str
    caption: str
    hashtags: list[str]
    call_to_action: str


class EmailCampaignRequest(BaseModel):
    product_name: str
    target_audience: str


class EmailCampaignResponse(BaseModel):
    subject: str
    email_body: str
    call_to_action: str