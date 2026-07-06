from contextlib import asynccontextmanager
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from typing import Dict, Any, Optional, List
import logging
from dotenv import load_dotenv

# Load environment variables before importing the agent
load_dotenv()

from .agent import CustomerServiceAgent

# ---------------------------------------------------------------------------
# Logging
# ---------------------------------------------------------------------------
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s - %(name)s - %(levelname)s - %(message)s",
)
logger = logging.getLogger(__name__)

# ---------------------------------------------------------------------------
# App lifespan
# ---------------------------------------------------------------------------

cs_agent: CustomerServiceAgent | None = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle hook."""
    global cs_agent
    logger.info("Starting Customer Service Agent…")
    cs_agent = CustomerServiceAgent()
    logger.info("Customer Service Agent ready.")
    yield
    logger.info("Shutting down Customer Service Agent…")


# ---------------------------------------------------------------------------
# FastAPI application
# ---------------------------------------------------------------------------

app = FastAPI(
    title="Customer Service Agent API",
    description=(
        "Central coordinator for all customer-facing interactions "
        "in the magbot.ai multi-agent eCommerce system."
    ),
    version="1.0.0",
    lifespan=lifespan,
)

# ---------------------------------------------------------------------------
# Request / Response models
# ---------------------------------------------------------------------------


class ReturnRequest(BaseModel):
    order_id: str
    reason: str
    items: Optional[List[str]] = None


class ComplaintRequest(BaseModel):
    order_id: str
    type: str
    description: str


class CancelOrderRequest(BaseModel):
    order_id: str
    reason: Optional[str] = None


class RefundStatusRequest(BaseModel):
    order_id: str


class DeliveryIssueRequest(BaseModel):
    order_id: str
    issue_type: str
    details: Optional[str] = None


class AcceptedResponse(BaseModel):
    status: str
    correlation_id: str
    message: str


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------


@app.get("/", summary="Service info")
def get_info() -> Dict[str, str]:
    return {
        "agent": "Customer Service Agent",
        "role": (
            "Central coordinator for all customer-facing interactions including "
            "returns, complaints, refunds, order cancellations, delivery issues, "
            "and proactive notifications."
        ),
        "platform": "magbot.ai",
        "docs": "/docs",
    }


@app.get("/health", summary="Health check")
def health_check() -> Dict[str, Any]:
    """Returns service health, including Redis and LLM connectivity."""
    redis_ok = (
        cs_agent is not None
        and cs_agent.publisher.redis_client is not None
    )
    llm_ok = cs_agent is not None and cs_agent.llm_handler.client is not None

    return {
        "status": "healthy",
        "service": "customer-service-agent",
        "redis": "connected" if redis_ok else "unavailable",
        "llm": "configured" if llm_ok else "fallback-mode",
    }


@app.post("/return-request", response_model=AcceptedResponse, summary="Submit return request")
def submit_return_request(req: ReturnRequest) -> AcceptedResponse:
    """Accept a product return request and route it to the Order Agent."""
    correlation_id = cs_agent.process_return_request(req.model_dump())
    return AcceptedResponse(
        status="accepted",
        correlation_id=correlation_id,
        message="Return request submitted successfully.",
    )


@app.post("/complaint", response_model=AcceptedResponse, summary="Submit a complaint")
def submit_complaint(req: ComplaintRequest) -> AcceptedResponse:
    """Accept a customer complaint and route it to the Order and Analytics agents."""
    correlation_id = cs_agent.process_complaint(req.model_dump())
    return AcceptedResponse(
        status="accepted",
        correlation_id=correlation_id,
        message="Complaint submitted successfully.",
    )


@app.post("/cancel-order", response_model=AcceptedResponse, summary="Cancel an order")
def cancel_order(req: CancelOrderRequest) -> AcceptedResponse:
    """Request cancellation of an order through the Order Agent."""
    correlation_id = cs_agent.process_cancellation(req.model_dump())
    return AcceptedResponse(
        status="accepted",
        correlation_id=correlation_id,
        message="Cancellation request submitted.",
    )


@app.post("/refund-status", response_model=AcceptedResponse, summary="Check refund status")
def check_refund_status(req: RefundStatusRequest) -> AcceptedResponse:
    """Enquire about the refund status for an order."""
    correlation_id = cs_agent.process_refund_status(req.model_dump())
    return AcceptedResponse(
        status="accepted",
        correlation_id=correlation_id,
        message="Refund status check initiated.",
    )


@app.post("/delivery-issue", response_model=AcceptedResponse, summary="Report a delivery issue")
def report_delivery_issue(req: DeliveryIssueRequest) -> AcceptedResponse:
    """Report a delivery problem and route it to the Logistics Agent."""
    correlation_id = cs_agent.process_delivery_issue(req.model_dump())
    return AcceptedResponse(
        status="accepted",
        correlation_id=correlation_id,
        message="Delivery issue reported.",
    )


@app.get("/status/{correlation_id}", summary="Get request status")
def get_status(correlation_id: str) -> Dict[str, Any]:
    """Poll the status of a previously submitted request by its correlation ID."""
    return cs_agent.get_status(correlation_id)
