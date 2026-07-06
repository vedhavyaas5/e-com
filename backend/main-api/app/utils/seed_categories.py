"""
Script to seed category data into MongoDB
"""
import asyncio
from motor.motor_asyncio import AsyncIOMotorClient
from datetime import datetime

# MongoDB connection
MONGODB_URL = "mongodb://localhost:27017"
DB_NAME = "ecommerce_db"

CATEGORIES = [
    {
        "name": "Men Fashion",
        "slug": "men-fashion",
        "description": "Men's apparel from the checked Indian fashion dataset",
        "image": "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=300&h=300&fit=crop",
        "is_active": True,
        "parent_id": None,
        "subcategories": ["Tshirts", "Shirts", "Jeans", "Shorts", "Trousers"]
    },
    {
        "name": "Women Fashion",
        "slug": "women-fashion",
        "description": "Women's apparel from the checked Indian fashion dataset",
        "image": "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=300&h=300&fit=crop",
        "is_active": True,
        "parent_id": None,
        "subcategories": ["Tops", "Dresses", "Skirts", "Leggings", "Kurtas"]
    },
    {
        "name": "Kids Fashion",
        "slug": "kids-fashion",
        "description": "Boys and girls apparel from the checked Indian fashion dataset",
        "image": "https://images.unsplash.com/photo-1503919545889-aef636e10ad4?w=300&h=300&fit=crop",
        "is_active": True,
        "parent_id": None,
        "subcategories": ["Tshirts", "Tops", "Shorts", "Skirts", "Clothing Set"]
    },
    {
        "name": "Footwear",
        "slug": "footwear",
        "description": "Shoes, heels, sandals, flats, and flip flops from the checked dataset",
        "image": "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300&h=300&fit=crop",
        "is_active": True,
        "parent_id": None,
        "subcategories": ["Casual Shoes", "Formal Shoes", "Heels", "Flats", "Flip Flops"]
    },
    {
        "name": "Sportswear",
        "slug": "sportswear",
        "description": "Sports shoes and activewear from the checked Indian fashion dataset",
        "image": "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?w=300&h=300&fit=crop",
        "is_active": True,
        "parent_id": None,
        "subcategories": ["Sports Shoes", "Sports Sandals", "Shorts", "Tshirts"]
    },
    {
        "name": "Ethnic Wear",
        "slug": "ethnic-wear",
        "description": "Ethnic fashion entries from the checked Indian fashion dataset",
        "image": "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=300&h=300&fit=crop",
        "is_active": True,
        "parent_id": None,
        "subcategories": ["Kurtas", "Salwar", "Dresses"]
    }
]

async def seed_categories():
    """Seed categories into MongoDB"""
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DB_NAME]
    categories_collection = db.categories
    
    print("Starting category seeding...")
    
    categories_created = 0
    
    for category_data in CATEGORIES:
        # Check if category already exists
        # Add timestamps
        category_data["updated_at"] = datetime.utcnow()

        result = await categories_collection.update_one(
            {"slug": category_data["slug"]},
            {
                "$set": category_data,
                "$setOnInsert": {"created_at": datetime.utcnow()},
            },
            upsert=True,
        )

        if result.upserted_id:
            print(f"  Created category: {category_data['name']} (ID: {result.upserted_id})")
            categories_created += 1
        else:
            print(f"  Updated category: {category_data['name']}")

    wanted_slugs = [category["slug"] for category in CATEGORIES]
    inactive_result = await categories_collection.update_many(
        {"slug": {"$nin": wanted_slugs}},
        {"$set": {"is_active": False, "updated_at": datetime.utcnow()}},
    )
    if inactive_result.modified_count:
        print(f"  Marked {inactive_result.modified_count} legacy categories inactive")
    
    print(f"\nSeeding completed. Created {categories_created} categories.")
    client.close()

if __name__ == "__main__":
    asyncio.run(seed_categories())
