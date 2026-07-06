from fastapi import APIRouter, HTTPException, status
from typing import List
import logging
from app.database import get_orders_collection, get_products_collection
from app.models.order import OrderCreate, OrderUpdate, OrderResponse
from bson import ObjectId
from datetime import datetime, timedelta
import random
import string

router = APIRouter(prefix="/api/orders", tags=["Orders"])
logger = logging.getLogger(__name__)

def generate_order_number():
    """Generate unique order number"""
    timestamp = datetime.utcnow().strftime('%Y%m%d')
    random_str = ''.join(random.choices(string.digits, k=6))
    return f"ORD{timestamp}{random_str}"

@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
async def create_order(
    order_data: OrderCreate
):
    """Create a new order"""
    orders_collection = get_orders_collection()
    products_collection = get_products_collection()
    
    # Verify stock for all items
    for item in order_data.items:
        try:
            product = await products_collection.find_one({"_id": ObjectId(item.product_id)})
        except:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid product ID: {item.product_id}"
            )
        
        if not product:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Product not found: {item.product_id}"
            )
        
        if product["stock"] < item.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for product: {product['name']}"
            )
    
    # Create order
    order_dict = order_data.model_dump()
    order_dict["order_number"] = generate_order_number()
    order_dict["status"] = "pending"
    order_dict["payment_status"] = "pending"
    order_dict["tracking_number"] = f"TRK{random.randint(100000000, 999999999)}"
    order_dict["estimated_delivery"] = (datetime.utcnow() + timedelta(days=5)).isoformat()
    order_dict["created_at"] = datetime.utcnow()
    order_dict["updated_at"] = datetime.utcnow()
    
    result = await orders_collection.insert_one(order_dict)
    
    # Update product stock
    for item in order_data.items:
        await products_collection.update_one(
            {"_id": ObjectId(item.product_id)},
            {"$inc": {"stock": -item.quantity}}
        )
    
    # Fetch created order
    created_order = await orders_collection.find_one({"_id": result.inserted_id})
    created_order["id"] = str(created_order["_id"])
    del created_order["_id"]
    
    return OrderResponse(**created_order)


@router.get("/{order_id}", response_model=OrderResponse)
async def get_order(
    order_id: str
):
    """Get a single order with detailed information"""
    orders_collection = get_orders_collection()
    products_collection = get_products_collection()
    
    try:
        order = await orders_collection.find_one({"_id": ObjectId(order_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order ID"
        )
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Enrich order items with current product data
    for item in order.get("items", []):
        try:
            product = await products_collection.find_one(
                {"_id": ObjectId(item["product_id"])},
                {"name": 1, "images": 1, "stock": 1, "is_active": 1}
            )
            if product:
                item["current_stock"] = product.get("stock", 0)
                item["is_available"] = product.get("is_active", False) and product.get("stock", 0) > 0
        except:
            pass
    
    order["id"] = str(order["_id"])
    del order["_id"]
    
    return OrderResponse(**order)

@router.get("/{order_id}/track", response_model=dict)
async def track_order(
    order_id: str
):
    """Get order tracking information"""
    orders_collection = get_orders_collection()
    
    try:
        order = await orders_collection.find_one({"_id": ObjectId(order_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order ID"
        )
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Create tracking timeline
    status_timeline = []
    statuses = ["pending", "confirmed", "processing", "shipped", "delivered"]
    current_status = order.get("status", "pending")
    current_index = statuses.index(current_status) if current_status in statuses else 0
    
    for idx, status_name in enumerate(statuses):
        timeline_item = {
            "status": status_name,
            "label": status_name.replace("_", " ").title(),
            "completed": idx <= current_index,
            "current": idx == current_index,
            "timestamp": order.get("updated_at") if idx == current_index else None
        }
        status_timeline.append(timeline_item)
    
    return {
        "order_id": str(order["_id"]),
        "order_number": order.get("order_number"),
        "current_status": current_status,
        "tracking_number": order.get("tracking_number"),
        "estimated_delivery": order.get("estimated_delivery"),
        "timeline": status_timeline,
        "last_updated": order.get("updated_at")
    }

@router.put("/{order_id}", response_model=OrderResponse)
async def update_order(
    order_id: str,
    order_data: OrderUpdate
):
    """Update order status (Admin only)"""
    orders_collection = get_orders_collection()
    
    try:
        existing_order = await orders_collection.find_one({"_id": ObjectId(order_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order ID"
        )
    
    if not existing_order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Update order
    update_data = order_data.model_dump(exclude_unset=True)
    update_data["updated_at"] = datetime.utcnow()
    
    await orders_collection.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": update_data}
    )
    
    # Fetch updated order
    updated_order = await orders_collection.find_one({"_id": ObjectId(order_id)})
    updated_order["id"] = str(updated_order["_id"])
    del updated_order["_id"]
    
    return OrderResponse(**updated_order)

@router.delete("/{order_id}", status_code=status.HTTP_204_NO_CONTENT)
async def cancel_order(
    order_id: str
):
    """Cancel an order"""
    orders_collection = get_orders_collection()
    products_collection = get_products_collection()
    
    try:
        order = await orders_collection.find_one({"_id": ObjectId(order_id)})
    except:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid order ID"
        )
    
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found"
        )
    
    # Check if order can be cancelled
    if order["status"] in ["shipped", "delivered", "cancelled"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel order with status: {order['status']}"
        )
    
    # Restore product stock
    for item in order["items"]:
        await products_collection.update_one(
            {"_id": ObjectId(item["product_id"])},
            {"$inc": {"stock": item["quantity"]}}
        )
    
    # Update order status
    await orders_collection.update_one(
        {"_id": ObjectId(order_id)},
        {"$set": {"status": "cancelled", "updated_at": datetime.utcnow()}}
    )