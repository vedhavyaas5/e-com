from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime
from bson import ObjectId

class OrderItem(BaseModel):
    product_id: str
    name: str
    price: float
    quantity: int
    image: str
    variant: Optional[Dict[str, str]] = None

class ShippingAddress(BaseModel):
    name: str
    phone: str
    email: str
    address: str
    city: str
    state: str
    zip_code: str
    country: str = "India"

class OrderBase(BaseModel):
    user_id: Optional[str] = None
    items: List[OrderItem]
    shipping_address: ShippingAddress
    payment_method: str
    subtotal: float
    tax: float
    shipping: float
    discount: float = 0
    total: float

class OrderCreate(OrderBase):
    pass

class OrderUpdate(BaseModel):
    status: Optional[str] = None
    payment_status: Optional[str] = None
    tracking_number: Optional[str] = None
    estimated_delivery: Optional[datetime] = None

class OrderInDB(OrderBase):
    id: str = Field(default_factory=lambda: str(ObjectId()), alias="_id")
    order_number: str
    status: str = "pending"  # pending, confirmed, processing, shipped, delivered, cancelled, returned
    payment_status: str = "pending"  # pending, completed, failed, refunded
    tracking_number: Optional[str] = None
    estimated_delivery: Optional[datetime] = None
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class Order(OrderBase):
    id: str = Field(alias="_id")
    order_number: str
    status: str
    payment_status: str
    tracking_number: Optional[str] = None
    estimated_delivery: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class OrderResponse(BaseModel):
    id: str
    user_id: Optional[str] = None
    order_number: str
    items: List[OrderItem]
    shipping_address: ShippingAddress
    payment_method: str
    status: str
    payment_status: str
    subtotal: float
    tax: float
    shipping: float
    discount: float
    total: float
    tracking_number: Optional[str] = None
    estimated_delivery: Optional[datetime] = None
    created_at: datetime
    updated_at: datetime

    class Config:
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}