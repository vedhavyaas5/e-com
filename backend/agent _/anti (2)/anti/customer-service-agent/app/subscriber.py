import redis
import json
import logging
import os
import time
from typing import Callable, Dict, Any

logger = logging.getLogger(__name__)

# How long (seconds) to block on xread before looping again.
# Must be shorter than socket_timeout to avoid spurious errors.
_BLOCK_MS = 9000
_SOCKET_TIMEOUT = 12.0
_RECONNECT_DELAY = 5  # seconds between reconnect attempts


class Subscriber:
    """
    Listens to multiple Redis Streams and dispatches events to registered
    handler callbacks.  Automatically reconnects if the Redis connection drops.
    """

    def __init__(self, redis_url: str = None):
        self._redis_url = redis_url or os.getenv("REDIS_URL", "redis://localhost:6379")
        self.redis_client = self._connect()

        # Streams to listen on: stream_name -> last-seen ID ("$" = only new)
        self.streams: Dict[str, str] = {
            "order-agent:events": "$",
            "logistics-agent:events": "$",
            "fraud-agent:events": "$",
            "analytics-agent:events": "$",
        }

        self.handlers: Dict[str, Callable] = {}

    # ------------------------------------------------------------------
    # Connection helpers
    # ------------------------------------------------------------------

    def _connect(self) -> redis.Redis | None:
        """Attempt to create and test a Redis connection; return None on failure."""
        try:
            client = redis.Redis.from_url(
                self._redis_url,
                decode_responses=True,
                socket_timeout=_SOCKET_TIMEOUT,
                socket_connect_timeout=5.0,
            )
            client.ping()
            logger.info(f"Subscriber connected to Redis at {self._redis_url}")
            return client
        except (redis.ConnectionError, redis.TimeoutError) as exc:
            logger.error(f"Subscriber Redis connection failed: {exc}")
            return None

    def _reconnect(self):
        """Block until a Redis connection is re-established."""
        logger.warning(f"Attempting Redis reconnect in {_RECONNECT_DELAY}s…")
        time.sleep(_RECONNECT_DELAY)
        self.redis_client = self._connect()

    # ------------------------------------------------------------------
    # Handler registration
    # ------------------------------------------------------------------

    def register_handler(self, event_type: str, handler: Callable):
        """Register a callback function for a specific event type."""
        self.handlers[event_type] = handler
        logger.info(f"Registered handler for event: {event_type}")

    # ------------------------------------------------------------------
    # Listen loop
    # ------------------------------------------------------------------

    def listen(self):
        """
        Blocking loop that reads from registered Redis Streams.
        Runs in a background daemon thread started by the agent.
        Gracefully handles connection loss and socket timeouts.
        """
        if not self.redis_client:
            logger.warning("Redis client not initialised — subscriber will retry until connected.")

        logger.info(f"Subscriber listening on: {list(self.streams.keys())}")

        while True:
            if not self.redis_client:
                self._reconnect()
                continue

            try:
                messages = self.redis_client.xread(self.streams, block=_BLOCK_MS)

                if messages:
                    for stream_name, stream_messages in messages:
                        for message_id, message_data in stream_messages:
                            self._process_message(stream_name, message_data)
                            # Advance the cursor for this stream
                            self.streams[stream_name] = message_id

            except (redis.ConnectionError, redis.TimeoutError) as exc:
                logger.error(f"Redis connection error: {exc}. Reconnecting…")
                self.redis_client = None  # force reconnect on next loop
            except TimeoutError:
                # Expected: xread block timeout — just loop again
                pass
            except Exception as exc:
                logger.error(f"Unexpected subscriber error: {exc}")
                time.sleep(1)

    # ------------------------------------------------------------------
    # Message processing
    # ------------------------------------------------------------------

    def _process_message(self, stream_name: str, message_data: Dict[str, Any]):
        """Parse and dispatch an incoming stream message to the right handler."""
        try:
            event_type = message_data.get("event_type")

            if event_type in self.handlers:
                # Payload was JSON-encoded when published; decode it back to dict.
                payload_str = message_data.get("payload", "{}")
                try:
                    message_data["payload"] = json.loads(payload_str)
                except (json.JSONDecodeError, TypeError):
                    pass  # Leave as raw string if parsing fails

                logger.info(f"Processing event '{event_type}' from '{stream_name}'")
                self.handlers[event_type](message_data)
            else:
                logger.debug(f"No handler for event type '{event_type}' on '{stream_name}'")

        except Exception as exc:
            logger.error(f"Failed to process message from '{stream_name}': {exc}")
