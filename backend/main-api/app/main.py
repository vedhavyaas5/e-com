from fastapi import FastAPI, Request, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from contextlib import asynccontextmanager
from datetime import datetime
import os
import logging

from app.config import settings
from app.database import connect_to_mongo, close_mongo_connection
from app.routes import products, orders, categories, reviews

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

# Create uploads directory if it doesn't exist
os.makedirs("uploads/products", exist_ok=True)

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Startup
    logger.info("Starting EComAI Main API...")
    await connect_to_mongo()
    logger.info("✓ Database connected")
    logger.info(f"✓ API running on http://{settings.api_host}:{settings.api_port}")
    yield
    # Shutdown
    logger.info("Shutting down EComAI Main API...")
    await close_mongo_connection()
    logger.info("✓ Database connection closed")

app = FastAPI(
    title="EComAI Main API",
    description="Main API Gateway for AI-Powered eCommerce Platform with integrated AI agents for customer service, inventory management, and marketing automation",
    version="1.0.0",
    lifespan=lifespan,
    docs_url="/docs",
    redoc_url="/redoc"
)

# Global exception handler
@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request: Request, exc: RequestValidationError):
    logger.error(f"Validation error: {exc.errors()}")
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "detail": exc.errors(),
            "message": "Validation error",
            "timestamp": datetime.utcnow().isoformat()
        }
    )

@app.exception_handler(Exception)
async def general_exception_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error: {str(exc)}", exc_info=True)
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "detail": "Internal server error",
            "message": str(exc) if settings.debug else "An unexpected error occurred",
            "timestamp": datetime.utcnow().isoformat()
        }
    )

# CORS Configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins if not settings.debug else ["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
    expose_headers=["*"]
)

# Mount static files
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")


app.include_router(products.router)
app.include_router(orders.router)
app.include_router(categories.router)
app.include_router(reviews.router)

@app.get("/")
async def root():
    """Root endpoint with API information"""
    return {
        "name": "EComAI Main API",
        "version": "1.0.0",
        "status": "active",
        "timestamp": datetime.utcnow().isoformat(),
        "documentation": {
            "swagger": "/docs",
            "redoc": "/redoc"
        },
        "endpoints": {
            "products": "/api/products",
            "orders": "/api/orders",
            "categories": "/api/categories",
            "reviews": "/api/reviews",

            "stats": "/api/stats",
            "health": "/api/health"
        },
        "ai_agents": {
            "customer_service": {
                "url": settings.customer_service_api_url,
                "description": "AI-powered customer support for queries, returns, and complaints"
            },
            "inventory": {
                "url": settings.inventory_agent_api_url,
                "description": "Automated inventory tracking and stock management"
            },
            "marketing": {
                "url": settings.marketing_agent_api_url,
                "description": "AI-generated marketing campaigns and promotional content"
            }
        }
    }

@app.get("/api/health")
async def health_check():
    """Health check endpoint for monitoring"""
    from app.database import get_database
    
    try:
        # Test database connection
        db = get_database()
        await db.command("ping")
        db_status = "connected"
    except Exception as e:
        logger.error(f"Database health check failed: {str(e)}")
        db_status = "disconnected"
    
    return {
        "status": "healthy" if db_status == "connected" else "unhealthy",
        "database": db_status,
        "timestamp": datetime.utcnow().isoformat(),
        "version": "1.0.0",
        "uptime": "operational"
    }

@app.get("/api/stats")
async def get_stats():
    """Get comprehensive platform statistics"""
    from app.database import get_products_collection, get_orders_collection, get_users_collection, get_categories_collection
    
    try:
        products_collection = get_products_collection()
        orders_collection = get_orders_collection()
        users_collection = get_users_collection()
        categories_collection = get_categories_collection()
        
        # Parallel queries for better performance
        total_products = await products_collection.count_documents({"is_active": True})
        total_orders = await orders_collection.count_documents({})
        total_users = await users_collection.count_documents({"is_active": True})
        total_categories = await categories_collection.count_documents({"is_active": True})
        
        # Get product stock stats
        in_stock = await products_collection.count_documents({"stock": {"$gt": 0}, "is_active": True})
        low_stock = await products_collection.count_documents({"stock": {"$gt": 0, "$lte": 10}, "is_active": True})
        out_of_stock = await products_collection.count_documents({"stock": 0, "is_active": True})
        
        # Get order stats by status
        order_stats = {}
        for status in ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled"]:
            count = await orders_collection.count_documents({"status": status})
            order_stats[status] = count
        
        # Get top categories
        categories = await categories_collection.find({"is_active": True}, {"name": 1, "slug": 1}).to_list(length=10)
        
        return {
            "overview": {
                "total_products": total_products,
                "total_orders": total_orders,
                "total_users": total_users,
                "total_categories": total_categories
            },
            "inventory": {
                "in_stock": in_stock,
                "low_stock": low_stock,
                "out_of_stock": out_of_stock,
                "stock_rate": round((in_stock / total_products * 100) if total_products > 0 else 0, 2)
            },
            "orders": order_stats,
            "categories": [{"name": cat["name"], "slug": cat["slug"]} for cat in categories],
            "timestamp": datetime.utcnow().isoformat()
        }
    except Exception as e:
        logger.error(f"Error fetching stats: {str(e)}")
        return {
            "error": "Failed to fetch statistics",
            "message": str(e) if settings.debug else "An error occurred"
        }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host=settings.api_host,
        port=settings.api_port,
        reload=settings.debug
    )