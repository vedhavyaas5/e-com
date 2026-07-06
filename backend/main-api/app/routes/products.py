from fastapi import APIRouter, HTTPException, status, Query, Depends
from typing import List, Optional
import logging
from app.database import get_products_collection, get_reviews_collection
from app.models.product import ProductCreate, ProductUpdate, ProductResponse, Product
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/products", tags=["Products"])
logger = logging.getLogger(__name__)

@router.get("", response_model=List[ProductResponse])
async def get_products(
    skip: int = Query(0, ge=0),
    limit: int = Query(20, ge=1, le=100),
    category: Optional[str] = None,
    brand: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    search: Optional[str] = None,
    sort_by: Optional[str] = Query(None, regex="^(price|rating|created_at)$"),
    sort_order: Optional[str] = Query("desc", regex="^(asc|desc)$"),
    in_stock: Optional[bool] = None
):
    """Get all products with filtering and pagination"""
    products_collection = get_products_collection()
    
    # Build query
    query = {}
    
    if category:
        query["category"] = category
    
    if brand:
        query["brand"] = brand
    
    if min_price is not None or max_price is not None:
        query["price"] = {}
        if min_price is not None:
            query["price"]["$gte"] = min_price
        if max_price is not None:
            query["price"]["$lte"] = max_price
    
    if search:
        query["$or"] = [
            {"name": {"$regex": search, "$options": "i"}},
            {"description": {"$regex": search, "$options": "i"}},
            {"tags": {"$regex": search, "$options": "i"}}
        ]
    
    if in_stock is not None:
        if in_stock:
            query["stock"] = {"$gt": 0}
        else:
            query["stock"] = 0
    
    # Build sort
    sort = []
    if sort_by:
        sort_direction = 1 if sort_order == "asc" else -1
        sort.append((sort_by, sort_direction))
    else:
        sort.append(("created_at", -1))
    
    # Execute query
    cursor = products_collection.find(query).sort(sort).skip(skip).limit(limit)
    products = await cursor.to_list(length=limit)
    
    # Convert ObjectId to string
    for product in products:
        product["id"] = str(product["_id"])
        del product["_id"]
    
    return [ProductResponse(**product) for product in products]

@router.get("/category/{category}/count")
async def get_products_count_by_category(category: str):
    """Get product count by category"""
    products_collection = get_products_collection()
    count = await products_collection.count_documents({"category": category})
    return {"category": category, "count": count}

@router.get("/search/suggestions")
async def get_search_suggestions(q: str = Query(..., min_length=2)):
    """Get intelligent search suggestions with ranking"""
    products_collection = get_products_collection()
    
    try:
        pipeline = [
            {
                "$match": {
                    "$and": [
                        {"is_active": True},
                        {
                            "$or": [
                                {"name": {"$regex": q, "$options": "i"}},
                                {"tags": {"$regex": q, "$options": "i"}},
                                {"brand": {"$regex": q, "$options": "i"}},
                                {"category": {"$regex": q, "$options": "i"}}
                            ]
                        }
                    ]
                }
            },
            {
                "$addFields": {
                    "relevance": {
                        "$add": [
                            {"$cond": [{"$regexMatch": {"input": "$name", "regex": f"^{q}", "options": "i"}}, 10, 0]},
                            {"$cond": [{"$regexMatch": {"input": "$name", "regex": q, "options": "i"}}, 5, 0]},
                            {"$cond": [{"$in": [q.lower(), {"$map": {"input": "$tags", "as": "tag", "in": {"$toLower": "$$tag"}}}]}, 3, 0]}
                        ]
                    }
                }
            },
            {"$sort": {"relevance": -1, "rating": -1}},
            {
                "$project": {
                    "name": 1,
                    "category": 1,
                    "brand": 1,
                    "price": 1,
                    "rating": 1,
                    "images": {"$arrayElemAt": ["$images", 0]},
                    "stock": 1
                }
            },
            {"$limit": 10}
        ]
        
        suggestions = await products_collection.aggregate(pipeline).to_list(length=10)
        
        for suggestion in suggestions:
            suggestion["id"] = str(suggestion["_id"])
            del suggestion["_id"]
        
        return {"suggestions": suggestions, "query": q}
    except Exception as e:
        logger.error(f"Search suggestion error: {str(e)}")
        return {"suggestions": [], "query": q, "error": str(e)}

@router.get("/trending")
async def get_trending_products(limit: int = Query(10, ge=1, le=50)):
    """Get trending products based on rating and review count"""
    products_collection = get_products_collection()
    
    try:
        pipeline = [
            {"$match": {"is_active": True, "stock": {"$gt": 0}}},
            {
                "$addFields": {
                    "trend_score": {
                        "$add": [
                            {"$multiply": ["$rating", 2]},
                            {"$divide": ["$review_count", 10]}
                        ]
                    }
                }
            },
            {"$sort": {"trend_score": -1}},
            {"$limit": limit}
        ]
        
        trending = await products_collection.aggregate(pipeline).to_list(length=limit)
        
        for product in trending:
            product["id"] = str(product["_id"])
            del product["_id"]
            del product["trend_score"]
        
        return trending
    except Exception as e:
        logger.error(f"Trending products error: {str(e)}")
        return []

@router.get("/deals")
async def get_deals(limit: int = Query(10, ge=1, le=50)):
    """Get products with best discounts"""
    products_collection = get_products_collection()
    
    try:
        pipeline = [
            {
                "$match": {
                    "is_active": True,
                    "stock": {"$gt": 0},
                    "original_price": {"$exists": True, "$ne": None}
                }
            },
            {
                "$addFields": {
                    "discount_percent": {
                        "$multiply": [
                            {"$divide": [
                                {"$subtract": ["$original_price", "$price"]},
                                "$original_price"
                            ]},
                            100
                        ]
                    }
                }
            },
            {"$match": {"discount_percent": {"$gte": 10}}},
            {"$sort": {"discount_percent": -1}},
            {"$limit": limit}
        ]
        
        deals = await products_collection.aggregate(pipeline).to_list(length=limit)
        
        for product in deals:
            product["id"] = str(product["_id"])
            del product["_id"]
        
        return deals
    except Exception as e:
        logger.error(f"Deals fetch error: {str(e)}")
        return []

@router.get("/{product_id}", response_model=ProductResponse)
async def get_product(product_id: str):
    """Get a single product by ID"""
    products_collection = get_products_collection()
    
    try:
        product = await products_collection.find_one({"_id": ObjectId(product_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid product ID"
        )
    
    if not product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    product["id"] = str(product["_id"])
    del product["_id"]
    
    return ProductResponse(**product)

@router.post("", response_model=ProductResponse, status_code=status.HTTP_201_CREATED)
async def create_product(
    product_data: ProductCreate
):
    """Create a new product (Admin only)"""
    products_collection = get_products_collection()
    
    # Check if SKU already exists
    existing_product = await products_collection.find_one({"sku": product_data.sku})
    if existing_product:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Product with this SKU already exists"
        )
    
    # Create product
    product_dict = product_data.model_dump()
    product_dict["rating"] = 0.0
    product_dict["review_count"] = 0
    product_dict["created_at"] = datetime.utcnow()
    product_dict["updated_at"] = datetime.utcnow()
    
    result = await products_collection.insert_one(product_dict)
    
    # Fetch created product
    created_product = await products_collection.find_one({"_id": result.inserted_id})
    created_product["id"] = str(created_product["_id"])
    del created_product["_id"]
    
    return ProductResponse(**created_product)

@router.put("/{product_id}", response_model=ProductResponse)
async def update_product(
    product_id: str,
    product_data: ProductUpdate
):
    """Update a product (Admin only)"""
    products_collection = get_products_collection()
    
    try:
        existing_product = await products_collection.find_one({"_id": ObjectId(product_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid product ID"
        )
    
    if not existing_product:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )
    
    # Update product
    update_data = product_data.model_dump(exclude_unset=True)
    update_data["updated_at"] = datetime.utcnow()
    
    await products_collection.update_one(
        {"_id": ObjectId(product_id)},
        {"$set": update_data}
    )
    
    # Fetch updated product
    updated_product = await products_collection.find_one({"_id": ObjectId(product_id)})
    updated_product["id"] = str(updated_product["_id"])
    del updated_product["_id"]
    
    return ProductResponse(**updated_product)

@router.delete("/{product_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_product(
    product_id: str
):
    """Delete a product (Admin only)"""
    products_collection = get_products_collection()
    
    try:
        result = await products_collection.delete_one({"_id": ObjectId(product_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid product ID"
        )
    
    if result.deleted_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Product not found"
        )

