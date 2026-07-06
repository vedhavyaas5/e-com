# magbot.ai — Multi-Agent eCommerce Platform

> A multi-agent backend system built with FastAPI, Google Gemini, Redis, and Python.
> Each agent is an independently deployable microservice responsible for a specific domain of the eCommerce platform.

---

## Table of Contents

1. [Platform Overview](#platform-overview)
2. [System Architecture](#system-architecture)
3. [Agent 1 — Marketing Agent](#agent-1--marketing-agent)
4. [Agent 2 — Customer Service Agent](#agent-2--customer-service-agent)
5. [Agent 3 — Inventory Agent](#agent-3--inventory-agent)
6. [Inter-Agent Communication](#inter-agent-communication)
7. [Technology Stack](#technology-stack)
8. [Known Issues & Limitations](#known-issues--limitations)
9. [Getting Started](#getting-started)

---

## Platform Overview

**magbot.ai** is an AI-powered multi-agent eCommerce backend where each agent owns a specific business domain:

| Agent | Domain | Location |
|-------|--------|----------|
| Marketing Agent | Campaign & email generation | `agent/` |
| Customer Service Agent | Customer request hub & orchestrator | `anti (2)/anti/customer-service-agent/` |
| Inventory Agent | Stock management & alerting | `inventory-agent/inventory-agent/backend/` |

All three agents are FastAPI applications sharing Redis as the communication backbone.

---

## System Architecture

```
                        ┌──────────────────────────────────────────┐
                        │           Customer (HTTP Requests)        │
                        └─────────────────┬────────────────────────┘
                                          │
                                          ▼
                        ┌──────────────────────────────────────────┐
                        │        Customer Service Agent            │
                        │   (Hub / Orchestrator — port 8000)       │
                        │                                          │
                        │  • Receives customer requests            │
                        │  • Generates AI replies (Gemini)         │
                        │  • Tracks request state in-memory        │
                        └──┬──────────────┬──────────────┬─────────┘
                           │ Redis        │ Redis        │ Redis
                           │ Streams      │ Streams      │ Streams
              ┌────────────▼──┐    ┌──────▼──────┐  ┌───▼────────────┐
              │  order-agent  │    │ logistics-  │  │ analytics-     │
              │  (external)   │    │ agent (ext) │  │ agent (ext)    │
              └───────────────┘    └─────────────┘  └────────────────┘
                           │ Redis Streams (inbound)
                           ◀── fraud-agent (external)

                        ┌──────────────────────────────────────────┐
                        │           Inventory Agent                │
                        │   (Stock Management — port 8001)         │
                        │                                          │
                        │  • REST CRUD for products & stock        │
                        │  • JWT Authentication                    │
                        │  • Publishes events → Redis Pub/Sub      │
                        └─────────────────┬────────────────────────┘
                                          │ Redis Pub/Sub
                                          │ channel: inventory_events
                                          ▼
                              (any subscribing service)

                        ┌──────────────────────────────────────────┐
                        │           Marketing Agent                │
                        │   (Campaign Generation — port 8002)      │
                        │                                          │
                        │  • REST API for AI campaign generation   │
                        │  • Caches Gemini responses in Redis      │
                        │  • Fully isolated — no messaging         │
                        └──────────────────────────────────────────┘
```

### Communication Patterns

| Agent | Pattern | Transport |
|-------|---------|-----------|
| Customer Service Agent | Publish + Subscribe | Redis Streams (persistent) |
| Inventory Agent | Publish only | Redis Pub/Sub (fire-and-forget) |
| Marketing Agent | None | Redis Cache (get/set) only |


---

## Agent 1 — Marketing Agent

**Location:** `agent/`  
**Purpose:** Generates AI-powered social media marketing campaigns and promotional emails using Google Gemini. Results are cached in Redis to avoid redundant API calls.  
**Status:** ~30% complete — heavy scaffolding present but most architecture folders are empty placeholders.

---

### Folder Structure

```
agent/
├── app/
│   ├── main.py                  # FastAPI app entry point, all active routes
│   ├── config.py                # App settings via pydantic-settings
│   ├── schemas.py               # Request/Response Pydantic models
│   ├── redis_client.py          # Unused secondary Redis client (hardcoded localhost)
│   ├── agent/                   # ⚠️ Empty placeholder
│   ├── api/
│   │   ├── routes.py            # ⚠️ Empty
│   │   ├── schemas.py           # ⚠️ Empty
│   │   └── v1/                  # ⚠️ Empty
│   ├── graph/
│   │   ├── graph.py             # ⚠️ Empty — planned LangGraph flow
│   │   ├── nodes.py             # ⚠️ Empty — planned LangGraph nodes
│   │   └── state.py             # ⚠️ Empty — planned agent state
│   ├── llm/
│   │   ├── prompts.py           # ⚠️ Empty
│   │   └── tools.py             # ⚠️ Empty
│   ├── models/
│   │   ├── campaign.py          # ⚠️ Empty — no DB models defined
│   │   └── database.py          # ⚠️ Empty
│   ├── services/
│   │   ├── ai_service.py        # ✅ Gemini campaign generation + Redis cache
│   │   ├── campaign_services.py # ⚠️ Unused prompt template string (not wired)
│   │   ├── email_service.py     # ✅ Gemini email generation + Redis cache
│   │   ├── event_service.py     # ⚠️ Empty
│   │   └── redis_service.py     # ✅ Redis get/set helpers
│   └── utils/
│       └── logger.py            # ⚠️ Empty
├── nodes.py                     # ⚠️ Empty root-level leftover file
├── Dockerfile                   # ⚠️ Broken — contains only `]`
└── requirements.txt
```


### API Endpoints

| Method | Path | Description | Auth |
|--------|------|-------------|------|
| `GET` | `/` | Root welcome message | None |
| `GET` | `/health` | Returns agent name and version | None |
| `POST` | `/campaign` | Generate a social media marketing campaign | None |
| `POST` | `/email-campaign` | Generate a promotional email | None |

#### `POST /campaign` — Request Body
```json
{
  "product": "Wireless Headphones",
  "audience": "tech-savvy millennials",
  "platform": "Instagram"
}
```

#### `POST /campaign` — Response
```json
{
  "campaign_title": "...",
  "tagline": "...",
  "description": "...",
  "caption": "...",
  "hashtags": ["#tag1", "#tag2", "#tag3", "#tag4", "#tag5"],
  "call_to_action": "..."
}
```

#### `POST /email-campaign` — Request Body
```json
{
  "product": "Wireless Headphones",
  "audience": "tech-savvy millennials"
}
```

#### `POST /email-campaign` — Response
```json
{
  "subject": "...",
  "email_body": "...",
  "call_to_action": "..."
}
```

---

### LLM Integration

- **Provider:** Google GenAI SDK (`google-genai`)
- **Model:** `gemini-2.5-flash`
- **Output format:** Strict JSON only (no markdown, no extra text)

**Campaign Prompt** instructs Gemini to return a JSON object with these fields:
- `campaign_title` — the campaign name
- `tagline` — short catchy line
- `description` — full campaign description
- `caption` — social media post caption
- `hashtags` — array of exactly 5 hashtags
- `call_to_action` — the CTA text

**Email Prompt** instructs Gemini to return a JSON object with:
- `subject` — email subject line
- `email_body` — full HTML-ready email body
- `call_to_action` — the CTA text

> ⚠️ **Bug:** `google-genai` is used in code but is **not listed** in `requirements.txt`.

---

### Caching Strategy

Both AI services follow a **cache-aside pattern**:

1. Check Redis using a deterministic key
2. If hit → return cached JSON immediately
3. If miss → call Gemini API → store result with 1-hour TTL → return result

| Service | Cache Key Format | TTL |
|---------|-----------------|-----|
| Campaign | `{product}:{audience}:{platform}` | 3600s |
| Email | `email:{product}:{audience}` | 3600s |

---

### Dependencies

```
fastapi
uvicorn
langgraph          # Installed but NOT used (graph/ folder is empty)
langchain          # Installed but NOT used
langchain-openai   # Installed but NOT used
python-dotenv
pydantic
redis
# google-genai     ⚠️ MISSING from requirements.txt but required
```

---

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `APP_NAME` | Application name | No |
| `APP_VERSION` | Application version | No |
| `APP_ENV` | Environment (dev/prod) | No |
| `GEMINI_API_KEY` | Google GenAI API key | **Yes** |
| `REDIS_URL` | Redis connection string e.g. `redis://localhost:6379` | **Yes** |
| `MYSQL_HOST` | MySQL host (declared but **never used**) | No |
| `MYSQL_PORT` | MySQL port (declared but **never used**) | No |
| `MYSQL_USER` | MySQL user (declared but **never used**) | No |
| `MYSQL_PASSWORD` | MySQL password (declared but **never used**) | No |

---

### Setup & Run

```bash
cd agent
pip install -r requirements.txt
pip install google-genai    # install missing dependency manually
cp .env.example .env        # edit with your keys
uvicorn app.main:app --reload --port 8002
```


---

## Agent 2 — Customer Service Agent

**Location:** `anti (2)/anti/customer-service-agent/`  
**Purpose:** The central orchestrator and customer-facing hub of the entire platform. It accepts all customer-initiated requests (returns, complaints, cancellations, refunds, delivery issues), routes them to downstream agents via Redis Streams, listens for responses, generates AI-powered customer replies using Gemini, and notifies customers via a notification service.  
**Status:** ~85% complete — the most production-ready agent in the platform.

---

### Folder Structure

```
customer-service-agent/
├── app/
│   ├── __init__.py
│   ├── main.py           # FastAPI app, lifespan hooks, all HTTP routes
│   ├── agent.py          # CustomerServiceAgent — full orchestration logic
│   ├── event_schema.py   # AgentEvent Pydantic model (the shared event contract)
│   ├── llm_handler.py    # Google GenAI integration with fallback mode
│   ├── publisher.py      # Redis Stream publisher (xadd)
│   └── subscriber.py     # Redis Stream subscriber (xread, background thread)
├── tests/
│   └── test_api.py       # Integration tests using FastAPI TestClient
├── .env
├── .env.example
├── .gitignore
├── requirements.txt
└── README.md
```

---

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/` | Service info — agent name, role, platform |
| `GET` | `/health` | Health check — Redis connectivity + LLM status |
| `POST` | `/return-request` | Submit a product return request |
| `POST` | `/complaint` | Submit a customer complaint |
| `POST` | `/cancel-order` | Request an order cancellation |
| `POST` | `/refund-status` | Enquire about a refund status |
| `POST` | `/delivery-issue` | Report a delivery problem |
| `GET` | `/status/{correlation_id}` | Poll the status of any request by its correlation ID |

All mutation endpoints (`POST`) return immediately with:
```json
{
  "status": "pending",
  "correlation_id": "550e8400-e29b-41d4-a716-446655440000",
  "message": "Your request has been received and is being processed."
}
```

The caller uses `GET /status/{correlation_id}` to poll until the status changes from `pending`.

---

### Request/Response Payloads

#### `POST /return-request`
```json
{
  "customer_id": "CUST-001",
  "order_id": "ORD-1234",
  "product_id": "PROD-567",
  "reason": "Defective product"
}
```

#### `POST /complaint`
```json
{
  "customer_id": "CUST-001",
  "order_id": "ORD-1234",
  "complaint": "Item arrived damaged"
}
```

#### `POST /cancel-order`
```json
{
  "customer_id": "CUST-001",
  "order_id": "ORD-1234"
}
```

#### `POST /refund-status`
```json
{
  "customer_id": "CUST-001",
  "order_id": "ORD-1234"
}
```

#### `POST /delivery-issue`
```json
{
  "customer_id": "CUST-001",
  "order_id": "ORD-1234",
  "issue": "Package not delivered after 5 days"
}
```


---

### Event Schema (Shared Contract)

Every event that flows between agents follows this Pydantic model (`event_schema.py`):

```python
class AgentEvent(BaseModel):
    event_id: str        # Auto-generated UUID4 — unique per event
    correlation_id: str  # Ties together all events for one customer request
    source: str          # Originating agent, default: "customer-service-agent"
    target: str          # Destination agent e.g. "order-agent"
    event_type: str      # Dot-notation event name e.g. "return.requested"
    timestamp: str       # UTC ISO8601 datetime string
    status: str          # pending / approved / failed / completed
    payload: Dict[str, Any]  # Event-specific data
```

This contract enables any agent in the system to parse, route, and respond to events in a consistent way.

---

### Agent Orchestration Logic

The `CustomerServiceAgent` class manages the full request lifecycle:

**Step 1 — Inbound Request (HTTP → Redis Stream)**
1. HTTP handler calls `agent.handle_*()` method
2. Agent generates a new UUID as `correlation_id`
3. Stores request metadata in `request_tracker` (in-memory dict)
4. Publishes `AgentEvent` to `customer-service-agent:events` stream via Redis `xadd`
5. Returns `correlation_id` to client

**Step 2 — Background Subscriber (Redis Stream → LLM → Notification)**
1. `RedisSubscriber` runs as a daemon thread, blocking on `xread` with 9-second timeout
2. On receiving a response event, routes to the correct handler by `event_type`
3. Handler calls `LLMHandler` to generate a human-friendly reply
4. Updates `request_tracker` with final status and AI-generated message
5. Publishes `notification.queued` event to `notification-service`

---

### Outbound Events Published

| Event Type | Target Agent | Triggered By |
|-----------|-------------|-------------|
| `return.requested` | order-agent | `POST /return-request` |
| `return.logged` | analytics-agent | `POST /return-request` |
| `complaint.raised` | order-agent | `POST /complaint` |
| `complaint.raised` | analytics-agent | `POST /complaint` (fan-out) |
| `cancellation.requested` | order-agent | `POST /cancel-order` |
| `refund.enquiry` | order-agent | `POST /refund-status` |
| `delivery.issue.raised` | logistics-agent | `POST /delivery-issue` |
| `notification.queued` | notification-service | After every AI reply generation |

---

### Inbound Events Subscribed

| Event Type | Source Stream | Handler Method | Action |
|-----------|--------------|----------------|--------|
| `return.approved` | `order-agent:events` | `handle_return_approved` | LLM reply confirming return |
| `return.rejected` | `order-agent:events` | `handle_return_rejected` | LLM reply explaining rejection |
| `cancellation.approved` | `order-agent:events` | `handle_cancellation_approved` | LLM reply confirming cancellation |
| `refund.processed` | `order-agent:events` | `handle_refund_processed` | LLM reply with refund amount + days |
| `complaint.acknowledged` | `order-agent:events` | `handle_complaint_acknowledged` | LLM reply acknowledging complaint |
| `return.label.created` | `logistics-agent:events` | `handle_return_label_created` | LLM reply with label URL |
| `delivery.rescheduled` | `logistics-agent:events` | `handle_delivery_rescheduled` | LLM reply with new delivery date |
| `delivery.failed` | `logistics-agent:events` | `handle_delivery_failed` | LLM reply explaining failure |
| `order.flagged` | `fraud-agent:events` | `handle_order_flagged` | LLM reply (fraud flag handling) |
| `report.generated` | `analytics-agent:events` | `handle_report_generated` | Log only, no reply |

---

### LLM Integration

- **Provider:** Google GenAI SDK (`google-genai`)
- **Model:** `gemini-2.0-flash`
- **Config:** `max_output_tokens=150`, `temperature=0.4`
- **Fallback Mode:** If `GEMINI_API_KEY` is missing or is the placeholder value, all methods return static strings — the agent remains functional without an API key.

**AI Reply Methods:**

| Method | Scenario | Prompt Goal |
|--------|----------|-------------|
| `generate_return_reply()` | Return approved/rejected | Empathetic, confirm or explain decline, ≤3 sentences |
| `generate_complaint_reply()` | Complaint acknowledged | Empathetic, assure review, ≤3 sentences |
| `generate_cancellation_reply()` | Cancellation approved/rejected | Confirm or explain order-already-shipped, ≤3 sentences |
| `generate_refund_reply()` | Refund processed | Inform of amount and processing time, ≤3 sentences |
| `generate_delivery_reply()` | Delivery rescheduled/failed | Explain delay, give new date, ≤3 sentences |
| `generate_label_reply()` | Return label ready | Provide label URL and instructions, ≤3 sentences |

All prompts set the LLM persona as: *"a customer service AI for an eCommerce platform"*.


### Redis Usage

- **Mechanism:** Redis Streams (`xadd` / `xread`) — persistent, ordered, replayable
- **Outbound stream:** `customer-service-agent:events` — all published events go here
- **Inbound streams (subscribed):**
  - `order-agent:events`
  - `logistics-agent:events`
  - `fraud-agent:events`
  - `analytics-agent:events`
- **Subscriber strategy:** `xread` with `block=9000ms` long-polling; cursor advances per message ID; auto-reconnects on disconnect
- **Payload encoding:** dict/list values JSON-encoded to strings for Redis field compatibility (Redis fields must be strings)

---

### Dependencies

```
fastapi>=0.115.6
uvicorn>=0.34.0
redis>=5.2.1
google-genai>=2.0.0
pydantic>=2.13.0
pydantic-settings>=2.7.0
python-dotenv>=1.0.1
httpx>=0.28.1
```

---

### Environment Variables

| Variable | Description | Required |
|----------|-------------|----------|
| `REDIS_URL` | Redis connection string e.g. `redis://localhost:6379` | **Yes** |
| `GEMINI_API_KEY` | Google GenAI API key | No (fallback mode activates if missing) |

---

### Testing

```bash
cd "anti (2)/anti/customer-service-agent"
pip install -r requirements.txt
pytest tests/
```

Tests use `FastAPI TestClient` — no live Redis or Gemini API required. Covers all endpoints and validates response structure.

---

### Setup & Run

```bash
cd "anti (2)/anti/customer-service-agent"
pip install -r requirements.txt
cp .env.example .env    # edit with your REDIS_URL and GEMINI_API_KEY
uvicorn app.main:app --reload --port 8000
```

---

### Design Patterns & Notes

| Pattern | Detail |
|---------|--------|
| Correlation ID | Every request gets a UUID that travels through all agents for full traceability |
| Async + Background Thread | FastAPI handles HTTP async; Redis subscriber runs as a `daemon=True` thread |
| Graceful Degradation | Publisher and LLMHandler both work without Redis / API key |
| Fan-out Publishing | Complaint events published to multiple agents in one request handler |
| In-memory State | `request_tracker` is a plain dict — restarts lose all pending request state |
| No Authentication | All endpoints are fully open — no auth layer |


---

## Agent 3 — Inventory Agent

**Location:** `inventory-agent/inventory-agent/backend/`  
**Purpose:** Manages the product catalog and stock levels. Provides a secure REST API for CRUD operations on products, stock updates, low-stock detection, and out-of-stock reporting. Publishes inventory change events to Redis Pub/Sub so that other agents (order, analytics, etc.) can react to stock changes in real time.  
**Status:** ~70% complete — cleanest architecture of the three with JWT auth, but all data is in-memory and the database layer is a stub.

---

### Folder Structure

```
backend/app/
├── .env
├── config.py              # dotenv-based config loader (⚠️ prints secrets to stdout)
├── api/
│   └── v1/
│       └── main.py        # FastAPI app + all routes + seeded product data
├── agent/
│   ├── inventory_agent.py # InventoryAgent — orchestration (cache + events)
│   ├── inventory_service.py # Pure business logic (CRUD, filtering)
│   ├── redis_client.py    # RedisClient — cache operations + pub/sub publisher
│   └── communication.py   # InventoryEvents constants
├── auth/
│   ├── auth.py            # login_user() — validates credentials
│   ├── dependencies.py    # get_current_user() FastAPI dependency
│   ├── jwt_handler.py     # JWT create + verify (python-jose)
│   ├── password.py        # bcrypt hash + verify (passlib)
│   └── users.py           # Hard-coded fake_users_db (not a real database)
└── db/
    └── database.py        # ⚠️ Stub only — connect/disconnect prints, no real DB
```

---

### API Endpoints

All endpoints except `/` and `POST /login` require a valid **JWT Bearer token**.

| Method | Path | Auth | Tag | Description |
|--------|------|------|-----|-------------|
| `GET` | `/` | No | System | Service status |
| `POST` | `/login` | No | — | OAuth2 password login, returns JWT access token |
| `GET` | `/products` | **Yes** | Products | List all products |
| `POST` | `/products` | **Yes** | Products | Add a new product |
| `DELETE` | `/products/{product_id}` | **Yes** | Products | Delete a product |
| `GET` | `/stock/{product_id}` | **Yes** | Inventory | Get stock level for a product |
| `PUT` | `/stock/{product_id}` | **Yes** | Inventory | Update stock quantity |
| `GET` | `/low-stock` | **Yes** | Inventory | List all products at/below reorder level |
| `GET` | `/out-of-stock` | **Yes** | Inventory | List all products with stock = 0 |
| `GET` | `/inventory-summary` | **Yes** | Reports | Dashboard summary with category counts |

---

### Authentication

- **Scheme:** OAuth2 Password Flow → JWT Bearer tokens
- **Login Endpoint:** `POST /login` accepts `application/x-www-form-urlencoded` (`OAuth2PasswordRequestForm`)
- **JWT Algorithm:** HS256 (configurable via `ALGORITHM` env var)
- **Token Expiry:** Configurable via `ACCESS_TOKEN_EXPIRE_MINUTES` (default: 30 mins)
- **Password Hashing:** bcrypt via `passlib[bcrypt]`

**Built-in Users (hard-coded in `users.py`):**

| Username | Password | Role |
|----------|----------|------|
| `rea` | `inventory123` | Admin |
| `manager` | `manager123` | Manager |

> ⚠️ Roles are defined but **not enforced** — any valid JWT token accesses all protected endpoints regardless of role.

**Login Example:**
```bash
curl -X POST http://localhost:8001/login \
  -d "username=rea&password=inventory123"

# Response:
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5...",
  "token_type": "bearer"
}
```

**Using the Token:**
```bash
curl -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5..." \
  http://localhost:8001/products
```


### Request/Response Payloads

#### `POST /products` — Add Product
```json
{
  "name": "Red Bull",
  "sku": "RB001",
  "category": "Energy Drink",
  "price": 25.00,
  "stock": 200,
  "reorder_level": 30,
  "supplier": "Red Bull GmbH"
}
```

#### `PUT /stock/{product_id}` — Update Stock
```json
{
  "stock": 150
}
```

#### `GET /inventory-summary` — Response
```json
{
  "total_products": 5,
  "available": 3,
  "low_stock": 1,
  "out_of_stock": 1,
  "by_category": {
    "Soft Drink": { "available": 2, "low_stock": 1, "out_of_stock": 0 },
    "Water": { "available": 0, "low_stock": 0, "out_of_stock": 1 }
  }
}
```

---

### Seeded Product Data

The following products are loaded into memory at startup in `main.py`:

| ID | SKU | Name | Category | Price | Stock | Reorder Level | Supplier | Status |
|----|-----|------|----------|-------|-------|---------------|----------|--------|
| 1 | PEP001 | Pepsi | Soft Drink | 20 | 100 | 20 | PepsiCo | ✅ Available |
| 2 | FAN001 | Fanta | Soft Drink | 20 | 80 | 20 | Coca-Cola Company | ✅ Available |
| 3 | COC001 | Coca-Cola | Soft Drink | 20 | 60 | 20 | Coca-Cola Company | ✅ Available |
| 4 | SPR001 | Sprite | Soft Drink | 18 | 15 | 20 | Coca-Cola Company | ⚠️ Low Stock |
| 5 | WAT001 | Water Bottle | Water | 15 | 0 | 20 | Local Supplier | 🔴 Out of Stock |

---

### Agent Orchestration Logic

The `InventoryAgent` class sits between routes and the service layer, adding caching and event publishing:

```
HTTP Route
    │
    ▼
InventoryAgent         ← orchestration layer
    │         │
    │         ▼
    │    RedisClient    ← cache reads/writes + event publisher
    │
    ▼
InventoryService       ← pure business logic (no external deps)
    │
    ▼
In-memory products list
```

**Read flow (cache-aside):**
1. Check Redis key `product:{id}` or `inventory`
2. If hit → return cached JSON
3. If miss → call `InventoryService` → cache result → return

**Write flow (write-through):**
1. Update `InventoryService` (in-memory list)
2. Update Redis cache
3. Publish event to `inventory_events` Pub/Sub channel

---

### Inventory Agent Methods

| Method | Cache Used | Event Published |
|--------|-----------|----------------|
| `get_all_products()` | `inventory` key | None |
| `get_product_by_id(id)` | `product:{id}` key | None |
| `low_stock_products()` | No cache | None |
| `out_of_stock_products()` | No cache | None |
| `inventory_summary()` | No cache | None |
| `update_product_cache(id, stock)` | Update `product:{id}` | `inventory.stock_updated` |
| `delete_product_cache(id)` | Delete `product:{id}` | `inventory.product_deleted` |
| `add_product_event(product)` | Set `product:{id}` | `inventory.product_added` |
| `notify_low_stock(product)` | No cache | `inventory.low_stock` |
| `notify_out_of_stock(product)` | No cache | `inventory.out_of_stock` |


### Redis Usage

**Dual purpose: caching AND event publishing**

**Cache Keys:**

| Key | Value | Notes |
|-----|-------|-------|
| `product:{id}` | JSON-encoded product dict | Per-product cache, no TTL ⚠️ |
| `inventory` | JSON-encoded full products list | Full inventory cache, no TTL ⚠️ |

**Pub/Sub:**
- **Channel:** `inventory_events`
- **Message format:** `{ "event": "<event_type>", "product": <product_dict> }`
- **Mechanism:** `redis.publish()` — fire-and-forget (messages lost if no subscriber is active)

**Inventory Events Published:**

| Constant | Event String | Trigger |
|----------|-------------|---------|
| `PRODUCT_ADDED` | `inventory.product_added` | `POST /products` |
| `PRODUCT_UPDATED` | `inventory.product_updated` | Internal update |
| `PRODUCT_DELETED` | `inventory.product_deleted` | `DELETE /products/{id}` |
| `STOCK_UPDATED` | `inventory.stock_updated` | `PUT /stock/{id}` |
| `LOW_STOCK` | `inventory.low_stock` | Detected after stock update |
| `OUT_OF_STOCK` | `inventory.out_of_stock` | Detected after stock update |

> ⚠️ **Bug:** `RedisClient` hardcodes `host="localhost"`, `port=6379` — the `REDIS_HOST` and `REDIS_PORT` env vars are declared in `.env` and `config.py` but are **never passed** to the Redis client.

---

### Dependencies

```
fastapi
uvicorn
redis
python-jose[cryptography]   # JWT token handling
passlib[bcrypt]             # Password hashing
python-dotenv
pydantic
```

---

### Environment Variables

| Variable | Description | Required | Notes |
|----------|-------------|----------|-------|
| `SECRET_KEY` | JWT signing secret key | **Yes** | ⚠️ Printed to stdout at startup |
| `ALGORITHM` | JWT algorithm e.g. `HS256` | **Yes** | |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | Token TTL in minutes | No | Default: 30 |
| `API_KEY` | Declared but **never used** | No | |
| `REDIS_HOST` | Redis host | No | ⚠️ Declared but hardcoded in client |
| `REDIS_PORT` | Redis port | No | ⚠️ Declared but hardcoded in client |

---

### Setup & Run

```bash
cd "inventory-agent/inventory-agent/backend"
pip install fastapi uvicorn redis python-jose[cryptography] passlib[bcrypt] python-dotenv pydantic
# Edit app/.env with SECRET_KEY, ALGORITHM, ACCESS_TOKEN_EXPIRE_MINUTES
uvicorn app.api.v1.main:app --reload --port 8001
```

---

### Design Patterns & Notes

| Pattern | Detail |
|---------|--------|
| Layered Architecture | Route → InventoryAgent → InventoryService — cleanest of the three agents |
| Cache-aside (reads) | Redis checked before calling service; miss populates cache |
| Write-through (writes) | Cache updated immediately after every mutation |
| Event-driven publishing | Every stock/product change fires a Redis Pub/Sub event |
| Pub/Sub vs Streams | Uses fire-and-forget Pub/Sub; messages lost if no subscriber active at publish time |
| No TTL on cache | Cached products never expire — can become stale |
| In-memory data store | All product data is a Python list in `main.py`; lost on restart |
| Database stub | `Database` class in `db/database.py` only prints "connected/disconnected", does nothing |
| Config security issue | `config.py` prints `SECRET_KEY` and all config values to stdout at startup |


---

## Inter-Agent Communication

### Communication Matrix

| From | To | Channel | Mechanism | Events |
|------|----|---------|-----------|--------|
| Customer Service | order-agent | `customer-service-agent:events` | Redis Streams | return.requested, complaint.raised, cancellation.requested, refund.enquiry |
| Customer Service | logistics-agent | `customer-service-agent:events` | Redis Streams | delivery.issue.raised |
| Customer Service | analytics-agent | `customer-service-agent:events` | Redis Streams | return.logged, complaint.raised |
| Customer Service | notification-service | `customer-service-agent:events` | Redis Streams | notification.queued |
| order-agent | Customer Service | `order-agent:events` | Redis Streams | return.approved, return.rejected, cancellation.approved, refund.processed, complaint.acknowledged |
| logistics-agent | Customer Service | `logistics-agent:events` | Redis Streams | return.label.created, delivery.rescheduled, delivery.failed |
| fraud-agent | Customer Service | `fraud-agent:events` | Redis Streams | order.flagged |
| analytics-agent | Customer Service | `analytics-agent:events` | Redis Streams | report.generated |
| Inventory Agent | (any subscriber) | `inventory_events` channel | Redis Pub/Sub | inventory.product_added, inventory.stock_updated, inventory.low_stock, inventory.out_of_stock, inventory.product_deleted |
| Marketing Agent | None | N/A | None | Isolated — no messaging |

### Redis Stream Keys (Customer Service Agent)

```
customer-service-agent:events   ← outbound (this agent writes here)
order-agent:events               ← inbound (this agent reads here)
logistics-agent:events           ← inbound (this agent reads here)
fraud-agent:events               ← inbound (this agent reads here)
analytics-agent:events           ← inbound (this agent reads here)
```

### Redis Pub/Sub Channel (Inventory Agent)

```
inventory_events     ← this agent publishes here; others subscribe
```

---

## Technology Stack

| Technology | Version | Usage |
|-----------|---------|-------|
| Python | 3.10+ | All agents |
| FastAPI | ≥0.115 | HTTP framework |
| Uvicorn | ≥0.34 | ASGI server |
| Redis | ≥5.2 | Caching, Streams, Pub/Sub |
| Google GenAI (`google-genai`) | ≥2.0 | Gemini LLM integration |
| Gemini 2.5 Flash | — | Marketing Agent LLM |
| Gemini 2.0 Flash | — | Customer Service Agent LLM |
| LangGraph | latest | Installed in Marketing Agent, unused |
| LangChain | latest | Installed in Marketing Agent, unused |
| pydantic | ≥2.0 | Data validation & settings |
| pydantic-settings | ≥2.7 | Environment config (Marketing Agent) |
| python-dotenv | ≥1.0 | Environment config (CS + Inventory) |
| python-jose | latest | JWT creation & verification |
| passlib[bcrypt] | latest | Password hashing |
| httpx | ≥0.28 | HTTP client (CS Agent tests) |
| pytest | latest | Tests (Customer Service Agent only) |

---

## Known Issues & Limitations

### Marketing Agent
- [ ] `google-genai` is **missing** from `requirements.txt` — install manually
- [ ] `Dockerfile` is broken — contains only `]`
- [ ] Large planned architecture (LangGraph, graph nodes, DB models) is entirely empty scaffolding
- [ ] Secondary `redis_client.py` is hardcoded to `localhost:6379` and unused
- [ ] MySQL config vars exist in settings but MySQL is never used anywhere
- [ ] No tests

### Customer Service Agent
- [ ] `request_tracker` is an in-memory dict — all pending request state is **lost on restart**
- [ ] Background subscriber uses `threading.Thread` instead of `asyncio` — mixes sync/async paradigms
- [ ] No authentication — all endpoints are fully open
- [ ] No persistent storage for event history or replies

### Inventory Agent
- [ ] `RedisClient` hardcodes `host="localhost"`, `port=6379` — ignores `REDIS_HOST`/`REDIS_PORT` from `.env`
- [ ] `config.py` **prints `SECRET_KEY`** and all config values to stdout at startup — security risk
- [ ] No TTL on Redis cache keys — products cached indefinitely, potential staleness
- [ ] Uses Redis Pub/Sub (fire-and-forget) — events are **lost** if no subscriber is active at publish time
- [ ] `Database` class in `db/database.py` is a non-functional stub
- [ ] All product data is in-memory — **lost on restart**
- [ ] User roles (Admin/Manager) are defined but **not enforced** on any endpoint
- [ ] Users are hard-coded in `users.py` — no real user management
- [ ] No `requirements.txt` found in the project tree
- [ ] No tests

### Platform-Wide
- [ ] No API gateway or service discovery
- [ ] No centralized logging or tracing (each agent logs independently)
- [ ] No Docker Compose for local development of the full stack
- [ ] The `order-agent`, `logistics-agent`, `fraud-agent`, `analytics-agent`, and `notification-service` are referenced throughout but are **not present** in this repository


---

## Getting Started

### Prerequisites

- Python 3.10+
- Redis server running locally on `localhost:6379`
- Google Gemini API key (for Marketing Agent and Customer Service Agent)

### Start Redis

```bash
# Using Docker (easiest)
docker run -d -p 6379:6379 redis:latest

# Or install locally (Ubuntu/Debian)
sudo apt install redis-server && redis-server
```

---

### Run All Three Agents

#### 1. Marketing Agent (port 8002)

```bash
cd "agent"
pip install fastapi uvicorn pydantic pydantic-settings redis python-dotenv google-genai

# Create .env
echo "APP_NAME=marketing-agent" > .env
echo "APP_VERSION=1.0.0" >> .env
echo "APP_ENV=development" >> .env
echo "GEMINI_API_KEY=your_key_here" >> .env
echo "REDIS_URL=redis://localhost:6379" >> .env

uvicorn app.main:app --reload --port 8002
```

#### 2. Customer Service Agent (port 8000)

```bash
cd "anti (2)/anti/customer-service-agent"
pip install -r requirements.txt

cp .env.example .env
# Edit .env:
#   REDIS_URL=redis://localhost:6379
#   GEMINI_API_KEY=your_key_here

uvicorn app.main:app --reload --port 8000
```

#### 3. Inventory Agent (port 8001)

```bash
cd "inventory-agent/inventory-agent/backend"
pip install fastapi uvicorn redis python-jose[cryptography] passlib[bcrypt] python-dotenv pydantic

# Create app/.env
echo "SECRET_KEY=your_super_secret_key_here" > app/.env
echo "ALGORITHM=HS256" >> app/.env
echo "ACCESS_TOKEN_EXPIRE_MINUTES=30" >> app/.env

uvicorn app.api.v1.main:app --reload --port 8001
```

---

### Verify All Agents Are Running

```bash
# Marketing Agent
curl http://localhost:8002/health

# Customer Service Agent
curl http://localhost:8000/health

# Inventory Agent
curl http://localhost:8001/
```

---

### Quick API Tour

#### Generate a Marketing Campaign
```bash
curl -X POST http://localhost:8002/campaign \
  -H "Content-Type: application/json" \
  -d '{"product": "Coca-Cola", "audience": "teenagers", "platform": "TikTok"}'
```

#### Submit a Customer Return Request
```bash
curl -X POST http://localhost:8000/return-request \
  -H "Content-Type: application/json" \
  -d '{"customer_id": "CUST-001", "order_id": "ORD-123", "product_id": "PROD-456", "reason": "Wrong item received"}'
```

#### Get Inventory Token + Check Stock
```bash
# Login
TOKEN=$(curl -s -X POST http://localhost:8001/login \
  -d "username=rea&password=inventory123" | python -c "import sys,json; print(json.load(sys.stdin)['access_token'])")

# Check low stock products
curl -H "Authorization: Bearer $TOKEN" http://localhost:8001/low-stock
```

---

### Running Tests (Customer Service Agent Only)

```bash
cd "anti (2)/anti/customer-service-agent"
pip install -r requirements.txt
pytest tests/ -v
```

---

*README generated from source analysis of the magbot.ai multi-agent platform.*
