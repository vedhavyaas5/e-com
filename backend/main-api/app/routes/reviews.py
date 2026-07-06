from fastapi import APIRouter, HTTPException, status, Depends, Query
from typing import List, Optional
from pydantic import BaseModel, Field
from app.database import get_reviews_collection, get_products_collection
from bson import ObjectId
from datetime import datetime

router = APIRouter(prefix="/api/reviews", tags=["Reviews"])

class ReviewCreate(BaseModel):
    product_id: str
    rating: int = Field(ge=1, le=5)
    title: str
    comment: str
    images: Optional[List[str]] = []

class ReviewResponse(BaseModel):
    id: str
    user_id: str
    product_id: str
    user_name: str
    user_avatar: Optional[str]
    rating: int
    title: str
    comment: str
    images: List[str]
    is_verified_purchase: bool
    helpful_count: int
    created_at: datetime

    class Config:
        json_encoders = {datetime: lambda v: v.isoformat()}

@router.post("", response_model=ReviewResponse, status_code=status.HTTP_201_CREATED)
async def create_review(
    review_data: ReviewCreate
):
    """Create a product review"""
    reviews_collection = get_reviews_collection()
    products_collection = get_products_collection()
    
    # Verify product exists
    try:
        product = await products_collection.find_one({"_id": ObjectId(review_data.product_id)})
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
    
    # Create review
    review_dict = review_data.model_dump()
    review_dict["user_id"] = "guest"
    review_dict["user_name"] = "Guest"
    review_dict["user_avatar"] = None
    review_dict["is_verified_purchase"] = False
    review_dict["helpful_count"] = 0
    review_dict["created_at"] = datetime.utcnow()
    
    result = await reviews_collection.insert_one(review_dict)
    
    # Update product rating
    all_reviews = await reviews_collection.find({"product_id": review_data.product_id}).to_list(length=1000)
    avg_rating = sum(r["rating"] for r in all_reviews) / len(all_reviews)
    
    await products_collection.update_one(
        {"_id": ObjectId(review_data.product_id)},
        {
            "$set": {
                "rating": round(avg_rating, 1),
                "review_count": len(all_reviews)
            }
        }
    )
    
    # Fetch created review
    created_review = await reviews_collection.find_one({"_id": result.inserted_id})
    created_review["id"] = str(created_review["_id"])
    del created_review["_id"]
    
    return ReviewResponse(**created_review)

@router.get("/product/{product_id}", response_model=List[ReviewResponse])
async def get_product_reviews(
    product_id: str,
    skip: int = Query(0, ge=0),
    limit: int = Query(10, ge=1, le=50),
    sort_by: str = Query("created_at", regex="^(created_at|rating|helpful_count)$")
):
    """Get reviews for a product"""
    reviews_collection = get_reviews_collection()
    
    # Build sort
    sort = [(sort_by, -1)]
    
    # Execute query
    cursor = reviews_collection.find({"product_id": product_id}).sort(sort).skip(skip).limit(limit)
    reviews = await cursor.to_list(length=limit)
    
    # Convert ObjectId to string
    for review in reviews:
        review["id"] = str(review["_id"])
        del review["_id"]
    
    return [ReviewResponse(**review) for review in reviews]

@router.post("/{review_id}/helpful")
async def mark_review_helpful(
    review_id: str
):
    """Mark a review as helpful"""
    reviews_collection = get_reviews_collection()
    
    try:
        result = await reviews_collection.update_one(
            {"_id": ObjectId(review_id)},
            {"$inc": {"helpful_count": 1}}
        )
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid review ID"
        )
    
    if result.modified_count == 0:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found"
        )
    
    return {"message": "Review marked as helpful"}

@router.delete("/{review_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_review(
    review_id: str
):
    """Delete a review"""
    reviews_collection = get_reviews_collection()
    products_collection = get_products_collection()
    
    try:
        review = await reviews_collection.find_one({"_id": ObjectId(review_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid review ID"
        )
    
    if not review:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Review not found"
        )
    
    # Delete review
    await reviews_collection.delete_one({"_id": ObjectId(review_id)})
    
    # Update product rating
    all_reviews = await reviews_collection.find({"product_id": review["product_id"]}).to_list(length=1000)
    
    if all_reviews:
        avg_rating = sum(r["rating"] for r in all_reviews) / len(all_reviews)
        await products_collection.update_one(
            {"_id": ObjectId(review["product_id"])},
            {
                "$set": {
                    "rating": round(avg_rating, 1),
                    "review_count": len(all_reviews)
                }
            }
        )
    else:
        await products_collection.update_one(
            {"_id": ObjectId(review["product_id"])},
            {
                "$set": {
                    "rating": 0.0,
                    "review_count": 0
                }
            }
        )