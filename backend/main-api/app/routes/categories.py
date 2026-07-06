from fastapi import APIRouter, HTTPException, status
from typing import List
from app.database import get_categories_collection, get_products_collection
from bson import ObjectId

router = APIRouter(prefix="/api/categories", tags=["Categories"])

@router.get("")
async def get_categories():
    """Get all categories"""
    categories_collection = get_categories_collection()
    cursor = categories_collection.find({"is_active": True})
    categories = await cursor.to_list(length=100)
    for category in categories:
        category["id"] = str(category["_id"])
        del category["_id"]
    return categories

@router.get("/{category_slug}")
async def get_category(category_slug: str):
    """Get category by slug"""
    categories_collection = get_categories_collection()
    category = await categories_collection.find_one({"slug": category_slug, "is_active": True})
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    category["id"] = str(category["_id"])
    del category["_id"]
    return category

@router.get("/{category_slug}/products")
async def get_category_products(category_slug: str, skip: int = 0, limit: int = 20):
    """Get products in a category"""
    categories_collection = get_categories_collection()
    products_collection = get_products_collection()
    category = await categories_collection.find_one({"slug": category_slug, "is_active": True})
    if not category:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Category not found")
    cursor = products_collection.find({"category": category["name"]}).skip(skip).limit(limit)
    products = await cursor.to_list(length=limit)
    for product in products:
        product["id"] = str(product["_id"])
        del product["_id"]
    return {
        "category": category["name"],
        "products": products,
        "total": await products_collection.count_documents({"category": category["name"]})
    }
