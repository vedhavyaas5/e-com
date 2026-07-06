# EComAI Main API Gateway

Main API Gateway for the AI-Powered eCommerce Platform. This backend service integrates MongoDB for data persistence and connects with three AI agent services.

## Features

- **User Authentication**: JWT-based authentication with role-based access control
- **Product Management**: Full CRUD operations with search, filtering, and pagination
- **Order Management**: Order creation, tracking, and management
- **MongoDB Integration**: Async MongoDB operations using Motor
- **Image Management**: Product image storage and serving
- **AI Agent Integration**: Connects to Customer Service, Inventory, and Marketing agents

## Tech Stack

- **FastAPI**: Modern Python web framework
- **MongoDB**: NoSQL database for data storage
- **Motor**: Async MongoDB driver
- **JWT**: JSON Web Tokens for authentication
- **Pydantic**: Data validation
- **bcrypt**: Password hashing

## Setup

### Prerequisites

- Python 3.10+
- MongoDB 6.0+
- Redis 7.0+

### Installation

1. **Create virtual environment**:
```bash
cd main-api
python -m venv venv
venv\Scripts\activate  # Windows
# source venv/bin/activate  # Linux/Mac
```

2. **Install dependencies**:
```bash
pip install -r requirements.txt
```

3. **Configure environment**:
```bash
copy .env.example .env
# Edit .env with your configuration
```

4. **Start MongoDB**:
```bash
# Using Docker
docker run -d -p 27017:27017 --name mongodb mongo:latest

# Or use local MongoDB installation
mongod --dbpath=./data/db
```

5. **Seed product data**:
```bash
python -m app.utils.seed_products
```

This will:
- Copy product images from `../dataset/` to `uploads/products/`
- Create product entries in MongoDB with proper references

### Running the API

**Development**:
```bash
uvicorn app.main:app --reload --port 8080
```

**Production**:
```bash
uvicorn app.main:app --host 0.0.0.0 --port 8080 --workers 4
```

## API Documentation

Once running, access:
- **Swagger UI**: http://localhost:8080/docs
- **ReDoc**: http://localhost:8080/redoc

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login (returns JWT token)
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/me` - Update current user

### Products
- `GET /api/products` - List products (with filters, search, pagination)
- `GET /api/products/{id}` - Get product details
- `POST /api/products` - Create product (admin only)
- `PUT /api/products/{id}` - Update product (admin only)
- `DELETE /api/products/{id}` - Delete product (admin only)
- `GET /api/products/search/suggestions` - Get search suggestions

### Orders
- `POST /api/orders` - Create new order
- `GET /api/orders` - Get user's orders
- `GET /api/orders/{id}` - Get order details
- `PUT /api/orders/{id}` - Update order (admin only)
- `DELETE /api/orders/{id}` - Cancel order

## Database Schema

### Users Collection
```json
{
  "_id": "ObjectId",
  "email": "user@example.com",
  "name": "John Doe",
  "phone": "+1234567890",
  "hashed_password": "...",
  "role": "user",
  "avatar": "/uploads/avatars/user.jpg",
  "is_active": true,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Products Collection
```json
{
  "_id": "ObjectId",
  "name": "Product Name",
  "description": "Product description",
  "price": 99.99,
  "original_price": 129.99,
  "category": "Electronics",
  "brand": "Brand Name",
  "sku": "PROD001",
  "tags": ["tag1", "tag2"],
  "images": ["/uploads/products/image1.jpg"],
  "specifications": {"key": "value"},
  "features": ["feature1", "feature2"],
  "stock": 100,
  "is_active": true,
  "rating": 4.5,
  "review_count": 120,
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

### Orders Collection
```json
{
  "_id": "ObjectId",
  "user_id": "user_object_id",
  "order_number": "ORD20240101123456",
  "items": [
    {
      "product_id": "product_object_id",
      "name": "Product Name",
      "price": 99.99,
      "quantity": 2,
      "image": "/uploads/products/image.jpg"
    }
  ],
  "shipping_address": {
    "name": "John Doe",
    "phone": "+1234567890",
    "address": "123 Main St",
    "city": "New York",
    "state": "NY",
    "zip_code": "10001",
    "country": "USA"
  },
  "payment_method": "card",
  "status": "pending",
  "payment_status": "pending",
  "subtotal": 199.98,
  "tax": 16.00,
  "shipping": 10.00,
  "discount": 0.00,
  "total": 225.98,
  "tracking_number": "TK123456789",
  "created_at": "2024-01-01T00:00:00Z",
  "updated_at": "2024-01-01T00:00:00Z"
}
```

## Authentication

All protected endpoints require JWT token in Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

### Login Example

```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "username=user@example.com&password=yourpassword"
```

Response:
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "token_type": "bearer",
  "user": {
    "id": "...",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  }
}
```

## AI Agent Integration

This API gateway connects to three AI agents:

1. **Customer Service Agent** (port 8000)
   - AI chat support
   - Return requests
   - Complaint handling
   - Delivery issues

2. **Inventory Agent** (port 8001)
   - Stock management
   - Low stock alerts
   - Product availability

3. **Marketing Agent** (port 8002)
   - Campaign generation
   - Email marketing
   - Social media content

## Product Images

Product images are stored in `uploads/products/` directory and served as static files.

Image URL format: `http://localhost:8080/uploads/products/{category}/{image.jpg}`

## Development

### Project Structure

```
main-api/
├── app/
│   ├── __init__.py
│   ├── main.py              # FastAPI app
│   ├── config.py            # Configuration
│   ├── database.py          # MongoDB connection
│   ├── auth/
│   │   └── security.py      # JWT & password handling
│   ├── models/
│   │   ├── user.py
│   │   ├── product.py
│   │   └── order.py
│   ├── routes/
│   │   ├── auth.py
│   │   ├── products.py
│   │   └── orders.py
│   └── utils/
│       └── seed_products.py # Product seeding script
├── uploads/
│   └── products/            # Product images
├── requirements.txt
├── .env.example
└── README.md
```

## Testing

Create test user:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "name": "Test User",
    "password": "testpassword123"
  }'
```

Get products:
```bash
curl http://localhost:8080/api/products
```

## Production Deployment

1. Set strong SECRET_KEY in .env
2. Configure proper CORS origins
3. Use production MongoDB instance
4. Enable HTTPS
5. Set up reverse proxy (Nginx/Traefik)
6. Use process manager (systemd/supervisor)
7. Monitor logs and performance

## License

MIT License