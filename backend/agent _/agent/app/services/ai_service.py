import json
from google import genai

from app.config import settings
from app.services.redis_service import get_campaign, save_campaign

client = genai.Client(api_key=settings.GEMINI_API_KEY)


def generate_campaign(product_name, target_audience, platform):

    cache_key = f"{product_name.lower()}:{target_audience.lower()}:{platform.lower()}"

    # Check Redis first
    cached_campaign = get_campaign(cache_key)

    if cached_campaign:
        print("Returning campaign from Redis")
        return json.loads(cached_campaign)

    print("Calling Gemini API...")

    prompt = f"""
You are an expert marketing strategist.

Create a marketing campaign for the following product.

Product Name: {product_name}
Target Audience: {target_audience}
Platform: {platform}

Return ONLY valid JSON.

Format:

{{
  "campaign_title": "",
  "tagline": "",
  "description": "",
  "caption": "",
  "hashtags": ["", "", "", "", ""],
  "call_to_action": ""
}}

Do not include markdown.
Do not include explanation.
Return JSON only.
"""

    response = client.models.generate_content(
        model="gemini-2.5-flash",
        contents=prompt
    )

    campaign = json.loads(response.text)

    # Save JSON string in Redis
    save_campaign(cache_key, json.dumps(campaign))

    print("Campaign saved in Redis")

    return campaign