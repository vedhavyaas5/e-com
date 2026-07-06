"""
Integration tests for the Customer Service Agent API.

Run with:
    venv\\Scripts\\pytest tests/ -v

The tests use TestClient which exercises the full FastAPI app without
needing a live Redis instance (Redis errors are handled gracefully).
"""

from fastapi.testclient import TestClient
import pytest

# ---------------------------------------------------------------------------
# Fixture
# ---------------------------------------------------------------------------


@pytest.fixture(scope="module")
def client():
    """Provide a reusable TestClient for the entire module."""
    from app.main import app
    with TestClient(app, raise_server_exceptions=True) as c:
        yield c


# ---------------------------------------------------------------------------
# Info & health
# ---------------------------------------------------------------------------


def test_get_info(client: TestClient):
    resp = client.get("/")
    assert resp.status_code == 200
    data = resp.json()
    assert data["agent"] == "Customer Service Agent"
    assert "magbot.ai" in data["platform"]


def test_health_check(client: TestClient):
    resp = client.get("/health")
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "healthy"
    assert data["service"] == "customer-service-agent"
    # Redis may be unavailable in CI — both states are valid
    assert data["redis"] in ("connected", "unavailable")
    assert data["llm"] in ("configured", "fallback-mode")


# ---------------------------------------------------------------------------
# Return request
# ---------------------------------------------------------------------------


def test_submit_return_request(client: TestClient):
    resp = client.post(
        "/return-request",
        json={"order_id": "ORD-001", "reason": "Defective item"},
    )
    assert resp.status_code == 200
    data = resp.json()
    assert data["status"] == "accepted"
    assert "correlation_id" in data
    assert len(data["correlation_id"]) == 36  # UUID4 length


def test_return_request_with_items(client: TestClient):
    resp = client.post(
        "/return-request",
        json={"order_id": "ORD-002", "reason": "Wrong size", "items": ["SKU-A", "SKU-B"]},
    )
    assert resp.status_code == 200


def test_return_request_missing_fields(client: TestClient):
    resp = client.post("/return-request", json={"order_id": "ORD-X"})
    assert resp.status_code == 422


# ---------------------------------------------------------------------------
# Complaint
# ---------------------------------------------------------------------------


def test_submit_complaint(client: TestClient):
    resp = client.post(
        "/complaint",
        json={"order_id": "ORD-003", "type": "quality", "description": "Product broken on arrival."},
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "accepted"


# ---------------------------------------------------------------------------
# Cancel order
# ---------------------------------------------------------------------------


def test_cancel_order(client: TestClient):
    resp = client.post("/cancel-order", json={"order_id": "ORD-004"})
    assert resp.status_code == 200
    assert resp.json()["status"] == "accepted"


def test_cancel_order_with_reason(client: TestClient):
    resp = client.post(
        "/cancel-order",
        json={"order_id": "ORD-005", "reason": "Changed my mind"},
    )
    assert resp.status_code == 200


# ---------------------------------------------------------------------------
# Refund status
# ---------------------------------------------------------------------------


def test_refund_status(client: TestClient):
    resp = client.post("/refund-status", json={"order_id": "ORD-006"})
    assert resp.status_code == 200
    assert resp.json()["status"] == "accepted"


# ---------------------------------------------------------------------------
# Delivery issue
# ---------------------------------------------------------------------------


def test_delivery_issue(client: TestClient):
    resp = client.post(
        "/delivery-issue",
        json={"order_id": "ORD-007", "issue_type": "lost_parcel", "details": "Tracking shows delivered but not received."},
    )
    assert resp.status_code == 200
    assert resp.json()["status"] == "accepted"


# ---------------------------------------------------------------------------
# Status polling
# ---------------------------------------------------------------------------


def test_status_not_found(client: TestClient):
    resp = client.get("/status/nonexistent-id")
    assert resp.status_code == 404


def test_status_roundtrip(client: TestClient):
    """Submit a request then retrieve its status."""
    create_resp = client.post(
        "/return-request",
        json={"order_id": "ORD-STATUS", "reason": "Testing status roundtrip"},
    )
    cid = create_resp.json()["correlation_id"]

    status_resp = client.get(f"/status/{cid}")
    assert status_resp.status_code == 200
    data = status_resp.json()
    assert data["type"] == "return"
    assert data["status"] == "pending"
    assert "created_at" in data
