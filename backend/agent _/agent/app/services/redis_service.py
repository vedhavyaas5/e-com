import redis
from app.config import settings

redis_client = redis.Redis.from_url(
    settings.REDIS_URL,
    decode_responses=True
)

def get_campaign(key: str):
    return redis_client.get(key)

def save_campaign(key: str, campaign: str):
    redis_client.set(key, campaign, ex=3600)