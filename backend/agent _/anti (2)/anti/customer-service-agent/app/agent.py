import logging
import uuid
import threading
from typing import Dict, Any, Optional
from datetime import datetime, timezone
from fastapi import HTTPException

from .event_schema import AgentEvent
from .publisher import Publisher
from .subscriber import Subscriber
from .llm_handler import LLMHandler

logger = logging.getLogger(__name__)

class CustomerServiceAgent:
    def __init__(self):
        self.publisher = Publisher()
        self.subscriber = Subscriber()
        self.llm_handler = LLMHandler()
        
        # In-memory store for tracking request status via correlation_id
        self.request_tracker: Dict[str, Dict[str, Any]] = {}
        
        self._register_handlers()
        
        # Start subscriber in a background thread
        self.subscriber_thread = threading.Thread(target=self.subscriber.listen, daemon=True)
        self.subscriber_thread.start()

    def _register_handlers(self):
        # Order Agent events
        self.subscriber.register_handler("return.approved", self.handle_return_approved)
        self.subscriber.register_handler("return.rejected", self.handle_return_rejected)
        self.subscriber.register_handler("cancellation.approved", self.handle_cancellation_approved)
        self.subscriber.register_handler("refund.processed", self.handle_refund_processed)
        self.subscriber.register_handler("complaint.acknowledged", self.handle_complaint_acknowledged)
        
        # Logistics Agent events
        self.subscriber.register_handler("return.label.created", self.handle_return_label_created)
        self.subscriber.register_handler("delivery.rescheduled", self.handle_delivery_rescheduled)
        self.subscriber.register_handler("delivery.failed", self.handle_delivery_failed)
        
        # Fraud Agent events
        self.subscriber.register_handler("order.flagged", self.handle_order_flagged)
        
        # Analytics Agent events
        self.subscriber.register_handler("report.generated", self.handle_report_generated)

    def _update_tracker(self, correlation_id: str, status: str, response_text: str = None):
        if correlation_id in self.request_tracker:
            self.request_tracker[correlation_id]["status"] = status
            self.request_tracker[correlation_id]["updated_at"] = datetime.now(timezone.utc).isoformat()
            if response_text:
                self.request_tracker[correlation_id]["response"] = response_text

    def _notify_customer(self, correlation_id: str, message: str, payload: Dict = None):
        """
        Emits notification.queued event to notify the customer
        """
        event = AgentEvent(
            correlation_id=correlation_id,
            target="notification-service",
            event_type="notification.queued",
            payload={"message": message, **(payload or {})}
        )
        self.publisher.publish_event(event)

    # --- Incoming HTTP Request Handlers ---

    def process_return_request(self, payload: Dict[str, Any]) -> str:
        correlation_id = str(uuid.uuid4())
        self.request_tracker[correlation_id] = {
            "type": "return",
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        # Send to Order Agent
        event = AgentEvent(
            correlation_id=correlation_id,
            target="order-agent",
            event_type="return.requested",
            payload=payload
        )
        self.publisher.publish_event(event)
        
        # Also log return for Analytics
        analytics_event = AgentEvent(
            correlation_id=correlation_id,
            target="analytics-agent",
            event_type="return.logged",
            payload=payload
        )
        self.publisher.publish_event(analytics_event)
        
        return correlation_id

    def process_complaint(self, payload: Dict[str, Any]) -> str:
        correlation_id = str(uuid.uuid4())
        self.request_tracker[correlation_id] = {
            "type": "complaint",
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        event = AgentEvent(
            correlation_id=correlation_id,
            target="order-agent",
            event_type="complaint.raised",
            payload=payload
        )
        self.publisher.publish_event(event)
        
        # CC Analytics agent
        analytics_event = AgentEvent(
            correlation_id=correlation_id,
            target="analytics-agent",
            event_type="complaint.raised",
            payload=payload
        )
        self.publisher.publish_event(analytics_event)
        return correlation_id

    def process_cancellation(self, payload: Dict[str, Any]) -> str:
        correlation_id = str(uuid.uuid4())
        self.request_tracker[correlation_id] = {
            "type": "cancellation",
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        event = AgentEvent(
            correlation_id=correlation_id,
            target="order-agent",
            event_type="cancellation.requested",
            payload=payload
        )
        self.publisher.publish_event(event)
        return correlation_id

    def process_refund_status(self, payload: Dict[str, Any]) -> str:
        correlation_id = str(uuid.uuid4())
        self.request_tracker[correlation_id] = {
            "type": "refund_enquiry",
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        event = AgentEvent(
            correlation_id=correlation_id,
            target="order-agent",
            event_type="refund.enquiry",
            payload=payload
        )
        self.publisher.publish_event(event)
        return correlation_id

    def process_delivery_issue(self, payload: Dict[str, Any]) -> str:
        correlation_id = str(uuid.uuid4())
        self.request_tracker[correlation_id] = {
            "type": "delivery_issue",
            "status": "pending",
            "created_at": datetime.now(timezone.utc).isoformat()
        }
        
        event = AgentEvent(
            correlation_id=correlation_id,
            target="logistics-agent",
            event_type="delivery.issue.raised",
            payload=payload
        )
        self.publisher.publish_event(event)
        return correlation_id

    def get_status(self, correlation_id: str) -> Dict[str, Any]:
        if correlation_id not in self.request_tracker:
            raise HTTPException(status_code=404, detail="Correlation ID not found")
        return self.request_tracker[correlation_id]

    # --- Event Handlers (From Subscriber) ---

    def handle_return_approved(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        reason = payload.get("reason", "Not specified")
        
        reply = self.llm_handler.generate_return_reply(order_id, reason, "approved")
        self._update_tracker(correlation_id, "completed", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_return_rejected(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        reason = payload.get("reason", "Not specified")
        
        reply = self.llm_handler.generate_return_reply(order_id, reason, "rejected")
        self._update_tracker(correlation_id, "completed", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_cancellation_approved(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        
        reply = self.llm_handler.generate_cancellation_reply(order_id, "approved")
        self._update_tracker(correlation_id, "completed", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_refund_processed(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        amount = payload.get("amount", 0.0)
        days = payload.get("days", 3)
        
        reply = self.llm_handler.generate_refund_reply(order_id, amount, days)
        self._update_tracker(correlation_id, "completed", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_complaint_acknowledged(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        complaint_type = payload.get("type", "general")
        
        reply = self.llm_handler.generate_complaint_reply(complaint_type, order_id)
        self._update_tracker(correlation_id, "completed", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_return_label_created(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        label_url = payload.get("label_url", "http://example.com/label.pdf")
        
        reply = self.llm_handler.generate_label_reply(order_id, label_url)
        self._update_tracker(correlation_id, "label_sent", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_delivery_rescheduled(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        new_date = payload.get("new_date", "TBD")
        
        reply = self.llm_handler.generate_delivery_reply(order_id, "rescheduled", new_date)
        self._update_tracker(correlation_id, "completed", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_delivery_failed(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        
        reply = self.llm_handler.generate_delivery_reply(order_id, "failed delivery attempt", "Please contact support.")
        self._update_tracker(correlation_id, "failed", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_order_flagged(self, message: Dict[str, Any]):
        payload = message.get("payload", {})
        correlation_id = message.get("correlation_id")
        order_id = payload.get("order_id", "UNKNOWN")
        
        reply = f"Important: Your order {order_id} has been flagged for security review. Our team will contact you shortly."
        self._update_tracker(correlation_id, "flagged", reply)
        self._notify_customer(correlation_id, reply, payload)

    def handle_report_generated(self, message: Dict[str, Any]):
        # Just logging for confirmation
        logger.info(f"Report generated event received: {message.get('correlation_id')}")
