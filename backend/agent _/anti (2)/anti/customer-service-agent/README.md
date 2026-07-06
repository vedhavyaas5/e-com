# Customer Service Agent

Central coordinator for all customer-facing interactions in the **magbot.ai** multi-agent eCommerce system. Built with **FastAPI**, **Redis Streams**, and the **Google GenAI SDK** (`google-genai`).

---

## Architecture

```
Client ──▶ FastAPI (customer-service-agent)
               │                  ▲
               │ publishes         │ subscribes
               ▼                  │
         Redis Streams ◀──────────┘
               │
      ┌────────┼────────┐
      ▼        ▼        ▼
 order-agent  logistics fraud/analytics
```

The agent exposes HTTP endpoints for customer actions and publishes events to Redis Streams. Downstream agents consume those events and publish responses back; the subscriber thread picks up those responses and generates AI-powered customer replies via the Gemini API.

---

## Setup

### 1. Prerequisites

| Tool | Purpose |
|------|---------|
| Python 3.12+ | Runtime |
| Redis 7+ | Event bus |
| Docker (optional) | Easy Redis setup |

### 2. Clone & navigate

```bash
cd customer-service-agent
```

### 3. Create virtual environment and install dependencies

```bash
python -m venv venv
# Windows
venv\Scripts\activate
# macOS / Linux
source venv/bin/activate

pip install -r requirements.txt
```

### 4. Environment variables

```bash
copy .env.example .env   # Windows
# or
cp .env.example .env     # macOS / Linux
```

Edit `.env`:

```env
# Required — get your key at https://aistudio.google.com/apikey
GEMINI_API_KEY=AIza...

# Redis URL (default works for local Docker)
REDIS_URL=redis://localhost:6379
```

> **Note:** Without `GEMINI_API_KEY`, the agent still runs and uses static fallback messages.

### 5. Start Redis

```bash
docker run -d --name redis -p 6379:6379 redis:7-alpine
```

Or install Redis locally and run `redis-server`.

---

## Running

```bash
uvicorn app.main:app --reload --port 8080
```

The server starts at `http://127.0.0.1:8080`.

---

## API Reference

| Method | Endpoint | Description |
|--------|----------|-------------|
| `GET`  | `/` | Service info |
| `GET`  | `/health` | Health check (Redis + LLM status) |
| `POST` | `/return-request` | Submit a product return |
| `POST` | `/complaint` | Submit a complaint |
| `POST` | `/cancel-order` | Request order cancellation |
| `POST` | `/refund-status` | Check refund status |
| `POST` | `/delivery-issue` | Report a delivery problem |
| `GET`  | `/status/{correlation_id}` | Poll a request's status |

### Interactive docs

- Swagger UI → `http://127.0.0.1:8080/docs`
- ReDoc → `http://127.0.0.1:8080/redoc`

### Example requests

```bash
# Health check
curl http://127.0.0.1:8080/health

# Submit a return
curl -X POST http://127.0.0.1:8080/return-request \
  -H 'Content-Type: application/json' \
  -d '{"order_id": "ORD-123", "reason": "Defective item"}'

# Poll status
curl http://127.0.0.1:8080/status/<correlation_id>
```

---

## Running tests

```bash
pip install pytest
pytest tests/ -v
```

Tests use FastAPI's `TestClient` and work without a live Redis instance.

---

## Project structure

```
customer-service-agent/
├── app/
│   ├── __init__.py
│   ├── main.py          # FastAPI app, routes, lifespan
│   ├── agent.py         # CustomerServiceAgent — orchestration
│   ├── event_schema.py  # AgentEvent Pydantic model
│   ├── llm_handler.py   # Google GenAI integration
│   ├── publisher.py     # Redis Stream publisher
│   └── subscriber.py    # Redis Stream subscriber (background thread)
├── tests/
│   └── test_api.py      # Integration tests
├── .env.example
├── requirements.txt
└── README.md
```
