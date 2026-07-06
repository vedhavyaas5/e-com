from motor.motor_asyncio import AsyncIOMotorClient, AsyncIOMotorDatabase
from typing import Optional
import logging
from app.config import settings

logger = logging.getLogger(__name__)

class MongoDB:
    client: Optional[AsyncIOMotorClient] = None
    db: Optional[AsyncIOMotorDatabase] = None

mongodb = MongoDB()

async def connect_to_mongo():
    """Connect to MongoDB with error handling and index creation"""
    try:
        mongodb.client = AsyncIOMotorClient(
            settings.mongodb_url,
            serverSelectionTimeoutMS=5000,
            connectTimeoutMS=10000
        )
        
        # Test connection
        await mongodb.client.admin.command('ping')
        
        mongodb.db = mongodb.client[settings.mongodb_db_name]
        logger.info(f"✓ Connected to MongoDB at {settings.mongodb_url}")
        logger.info(f"✓ Using database: {settings.mongodb_db_name}")
        
        # Create indexes for better performance
        await create_indexes()
        
    except Exception as e:
        logger.error(f"Failed to connect to MongoDB: {str(e)}")
        raise

async def close_mongo_connection():
    """Close MongoDB connection gracefully"""
    try:
        if mongodb.client:
            mongodb.client.close()
            logger.info("✓ Closed MongoDB connection")
    except Exception as e:
        logger.error(f"Error closing MongoDB connection: {str(e)}")

async def create_indexes():
    """Create database indexes for optimized queries"""
    try:
        # Users collection indexes
        await mongodb.db.users.create_index("email", unique=True)
        await mongodb.db.users.create_index("created_at")
        
        # Products collection indexes
        await mongodb.db.products.create_index("sku", unique=True)
        await mongodb.db.products.create_index("category")
        await mongodb.db.products.create_index("brand")
        await mongodb.db.products.create_index("price")
        await mongodb.db.products.create_index("rating")
        await mongodb.db.products.create_index([("name", "text"), ("description", "text")])
        await mongodb.db.products.create_index("created_at")
        
        # Orders collection indexes
        await mongodb.db.orders.create_index("user_id")
        await mongodb.db.orders.create_index("order_number", unique=True)
        await mongodb.db.orders.create_index("status")
        await mongodb.db.orders.create_index("created_at")
        
        # Categories collection indexes
        await mongodb.db.categories.create_index("slug", unique=True)
        await mongodb.db.categories.create_index("parent_id")
        
        # Reviews collection indexes
        await mongodb.db.reviews.create_index("product_id")
        await mongodb.db.reviews.create_index("user_id")
        await mongodb.db.reviews.create_index("created_at")
        
        # Wishlist collection indexes
        await mongodb.db.wishlist.create_index([("user_id", 1), ("product_id", 1)], unique=True)
        
        logger.info("✓ Database indexes created")
    except Exception as e:
        logger.warning(f"Index creation warning: {str(e)}")

def get_database() -> AsyncIOMotorDatabase:
    """Get database instance"""
    return mongodb.db

# Collection getters
def get_users_collection():
    return mongodb.db.users

def get_products_collection():
    return mongodb.db.products

def get_orders_collection():
    return mongodb.db.orders

def get_categories_collection():
    return mongodb.db.categories

def get_reviews_collection():
    return mongodb.db.reviews

def get_addresses_collection():
    return mongodb.db.addresses

def get_wishlist_collection():
    return mongodb.db.wishlist

def get_notifications_collection():
    return mongodb.db.notifications