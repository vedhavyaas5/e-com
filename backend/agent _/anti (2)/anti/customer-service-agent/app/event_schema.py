from pydantic import BaseModel, Field, ConfigDict
from datetime import datetime, timezone
import uuid
from typing import Dict, Any, Optional

class AgentEvent(BaseModel):
    """
    Standard event schema for communication between agents in magbot.ai
    """
    model_config = ConfigDict(
        json_schema_extra={
            "example": {
                "event_id": "123e4567-e89b-12d3-a456-426614174000",
                "correlation_id": "abc-123",
                "source": "customer-service-agent",
                "target": "order-agent",
                "event_type": "return.requested",
                "timestamp": "2023-01-01T00:00:00+00:00",
                "status": "pending",
                "payload": {"order_id": "ORD-456", "reason": "defective"},
            }
        }
    )

    event_id: str = Field(default_factory=lambda: str(uuid.uuid4()), description="auto-generated UUID")
    correlation_id: str = Field(..., description="tracks full journey across agents")
    source: str = Field(default="customer-service-agent", description="source agent")
    target: str = Field(..., description="target agent e.g. order-agent")
    event_type: str = Field(..., description="e.g. return.requested")
    timestamp: str = Field(default_factory=lambda: datetime.now(timezone.utc).isoformat(), description="UTC ISO format")
    status: str = Field(default="pending", description="pending / approved / failed / completed")
    payload: Dict[str, Any] = Field(default_factory=dict, description="actual event data here")

