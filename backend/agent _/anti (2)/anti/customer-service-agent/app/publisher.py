import redis
import json
import logging
import os
from .event_schema import AgentEvent

logger = logging.getLogger(__name__)


class Publisher:
    """
    Publishes AgentEvent objects to the customer-service-agent Redis Stream.
    Silently degrades when Redis is unavailable.
    """

    STREAM_NAME = "customer-service-agent:events"

    def __init__(self, redis_url: str = None):
        redis_url = redis_url or os.getenv("REDIS_URL", "redis://localhost:6379")
        try:
            self.redis_client = redis.Redis.from_url(
                redis_url,
                decode_responses=True,
                socket_timeout=5.0,
                socket_connect_timeout=5.0,
            )
            self.redis_client.ping()
            logger.info(f"Publisher connected to Redis at {redis_url}")
        except (redis.ConnectionError, redis.TimeoutError) as exc:
            logger.error(f"Publisher Redis connection failed: {exc}")
            self.redis_client = None

    def publish_event(self, event: AgentEvent) -> bool:
        """
        Serialise and publish an AgentEvent to the Redis Stream.
        Returns True on success, False when Redis is unavailable.
        """
        if not self.redis_client:
            logger.warning(
                f"Redis unavailable — cannot publish event '{event.event_type}' "
                f"(correlation_id={event.correlation_id})."
            )
            return False

        try:
            event_dict = event.model_dump()
            # Redis stream field values must be strings/bytes
            stream_data = {
                k: json.dumps(v) if isinstance(v, (dict, list)) else str(v)
                for k, v in event_dict.items()
            }
            msg_id = self.redis_client.xadd(self.STREAM_NAME, stream_data)
            logger.info(
                f"Published '{event.event_type}' → '{self.STREAM_NAME}' "
                f"(msg_id={msg_id}, correlation_id={event.correlation_id})"
            )
            return True
        except Exception as exc:
            logger.error(f"Failed to publish event '{event.event_type}': {exc}")
            return False
