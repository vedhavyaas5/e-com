from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import datetime
from bson import ObjectId

class ProductBase(BaseModel):
    name: str
    description: str
    price: float = Field(gt=0)
    original_price: Optional[float] = None
    category: str
    brand: str
    sku: str
    tags: List[str] = []
    images: List[str] = []
    specifications: Dict[str, str] = {}
    features: List[str] = []
    stock: int = Field(ge=0)
    is_active: bool = True

class ProductCreate(ProductBase):
    pass

class ProductUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    price: Optional[float] = None
    original_price: Optional[float] = None
    category: Optional[str] = None
    brand: Optional[str] = None
    tags: Optional[List[str]] = None
    images: Optional[List[str]] = None
    specifications: Optional[Dict[str, str]] = None
    features: Optional[List[str]] = None
    stock: Optional[int] = None
    is_active: Optional[bool] = None

class ProductInDB(ProductBase):
    id: str = Field(default_factory=lambda: str(ObjectId()), alias="_id")
    rating: float = 0.0
    review_count: int = 0
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class Product(ProductBase):
    id: str = Field(alias="_id")
    rating: float = 0.0
    review_count: int = 0
    created_at: datetime
    updated_at: datetime

    class Config:
        populate_by_name = True
        json_encoders = {ObjectId: str}

class ProductResponse(BaseModel):
    id: str
    name: str
    description: str
    price: float
    original_price: Optional[float] = None
    category: str
    brand: str
    sku: str
    tags: List[str]
    images: List[str]
    specifications: Dict[str, str]
    features: List[str]
    stock: int
    is_active: bool
    rating: float
    review_count: int
    created_at: datetime
    updated_at: datetime

    class Config:
        json_encoders = {ObjectId: str, datetime: lambda v: v.isoformat()}