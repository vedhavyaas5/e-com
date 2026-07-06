import json
from google import genai

from app.config import settings
from app.services.redis_service import get_campaign, save_campaign

client = genai.Client(api_key=settings.GEMINI_API_KEY)


def generate_email(product_name, target_audience):

    cache_key = f"email:{product_name.lower()}:{target_audience.lower()}"

    # Check Redis first
    cached_email = get_campaign(cache_key)

    if cached_email:
        print("Returning email from Redis")
        return json.loads(cached_email)

    print("Calling Gemini API for email...")

    prompt = f"""
You are an expert email marketing specialist.

Create a promotional email for the following product.

Product Name: {product_name}
Target Audience: {target_audience}

Return ONLY valid JSON.

Format:

{{
    "subject": "",
    "email_body": "",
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

    email = json.loads(response.text)

    # Save in Redis
    save_campaign(cache_key, json.dumps(email))

    print("Email saved in Redis")

    return email