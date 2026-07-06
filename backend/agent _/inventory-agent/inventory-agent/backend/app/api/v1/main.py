from fastapi import FastAPI, HTTPException
from fastapi.security import OAuth2PasswordRequestForm
from pydantic import BaseModel
from fastapi import status
from app.agent.inventory_service import InventoryService
from app.agent.inventory_agent import InventoryAgent
from fastapi import Depends
from app.auth.dependencies import get_current_user
from app.auth.auth import login_user
app = FastAPI(
    title="Inventory Agent",
    description="Inventory Management Service for the Retail Multi-Agent E-commerce Platform. This service manages products, stock levels, inventory monitoring, and inventory analytics for other business agents.",
    version="1.0.0"
)


class Product(BaseModel):
    id: int
    sku: str
    name: str
    category: str
    price: float
    stock: int
    reorder_level: int
    supplier: str


products = [
    {
        "id": 1,
        "sku": "PEP001",
        "name": "Pepsi",
        "category": "Soft Drink",
        "price": 20,
        "stock": 100,
        "reorder_level": 20,
        "supplier": "PepsiCo"
    },
    {
        "id": 2,
        "sku": "FAN001",
        "name": "Fanta",
        "category": "Soft Drink",
        "price": 20,
        "stock": 80,
        "reorder_level": 20,
        "supplier": "Coca-Cola Company"
    },
    {
        "id": 3,
        "sku": "COC001",
        "name": "Coca-Cola",
        "category": "Soft Drink",
        "price": 20,
        "stock": 60,
        "reorder_level": 20,
        "supplier": "Coca-Cola Company"
    },
    {
        "id": 4,
        "sku": "SPR001",
        "name": "Sprite",
        "category": "Soft Drink",
        "price": 18,
        "stock": 15,
        "reorder_level": 20,
        "supplier": "Coca-Cola Company"
    },
    {
        "id": 5,
        "sku": "WAT001",
        "name": "Water Bottle",
        "category": "Water",
        "price": 15,
        "stock": 0,
        "reorder_level": 20,
        "supplier": "Local Supplier"
    }
]
inventory_service = InventoryService(products)
inventory_agent = InventoryAgent(products)

@app.get(
    "/",
    tags=["System"],
    summary="Inventory Agent Status",
    description="Checks whether the Inventory Agent service is running successfully."
)
def home():
    return {"message": "Inventory Agent Running"}
@app.post("/login")
def login(
    form_data: OAuth2PasswordRequestForm = Depends()
):
    print("Username:", form_data.username)
    print("Password:", form_data.password)
    print("Grant Type:", form_data.grant_type)
    print("Client ID:", form_data.client_id)
    print("Client Secret:", form_data.client_secret)

    return login_user(
        form_data.username,
        form_data.password
    )
@app.get(
    "/products",
    tags=["Products"],
    summary="Get All Products",
    description="Returns the complete list of products available in the inventory."
)
def get_products(
    current_user=Depends(get_current_user)
):
    return inventory_agent.get_all_products()


@app.get(
    "/stock/{product_id}",
    tags=["Inventory"],
    summary="Get Product Stock",
    description="Returns the current stock available for a specific product."
)
def get_stock(product_id: int,current_user=Depends(get_current_user)):
    product = inventory_agent.get_product_by_id(product_id)

    if not product:
         raise HTTPException(
              status_code=404,
              detail="Product not found"
    )

    return {
        "product_id": product["id"],
        "product_name": product["name"],
        "stock": product["stock"]
}
@app.get(
    "/low-stock",
    tags=["Inventory"],
    summary="Low Stock Products",
    description="Returns products whose stock has reached or fallen below the reorder level."
)
def low_stock(current_user=Depends(get_current_user)
    ):
    return inventory_agent.low_stock_products()


@app.get(
    "/out-of-stock",
    tags=["Inventory"],
    summary="Out Of Stock Products",
    description="Returns products that are completely unavailable in inventory."
)
def out_of_stock(current_user=Depends(get_current_user)):
    return inventory_agent.out_of_stock_products()

@app.get(
    "/inventory-summary",
    tags=["Reports"],
    summary="Inventory Dashboard Summary",
    description="Returns an overall summary of inventory including available, low-stock and out-of-stock products."
)
def inventory_summary(current_user=Depends(get_current_user)):
    return inventory_agent.inventory_summary()
@app.post(
    "/products",
    tags=["Products"],
    summary="Add New Product",
    description="Adds a new product into the inventory system.",
    status_code=status.HTTP_201_CREATED
)
def add_product(product: Product,current_user=Depends(get_current_user)):

    print("\n========== NEW REQUEST ==========")
    print("Received Product:", product)

    for existing_product in products:
        print(
            f"Comparing Existing ID: {existing_product['id']} "
            f"with New ID: {product.id}"
        )

        if existing_product["id"] == product.id:
            print("Duplicate Product ID Found!")
            raise HTTPException(
                status_code=400,
                detail="Product ID already exists."
            )

    for existing_product in products:
        if existing_product["sku"] == product.sku:
            print("Duplicate SKU Found!")
            raise HTTPException(
                status_code=400,
                detail="SKU already exists."
            )

    try:
       inventory_agent.add_product_event(product.dict())
    except Exception as e:
       print(e)

    products.append(product.dict())

    print("Product Added Successfully!")

    return {
        "message": "Product added successfully",
        "product": product
    }

@app.put(
    "/stock/{product_id}",
    tags=["Inventory"],
    summary="Update Product Stock",
    description="Updates the stock quantity of an existing product."
)
def update_stock(product_id: int, stock: int,current_user=Depends(get_current_user)):

    for product in products:
        if product["id"] == product_id:

            if stock < 0:
               raise HTTPException(
                    status_code=400,
                    detail="Stock cannot be negative."
    )
            
            product["stock"] = stock
            inventory_agent.update_product_cache(product)

            return {
                "message": "Stock updated successfully",
                "product": product
            }

    raise HTTPException(
        status_code=404,
        detail="Product not found"
    )


@app.delete(
    "/products/{product_id}",
    tags=["Products"],
    summary="Delete Product",
    description="Deletes a product from the inventory."
)
def delete_product(product_id: int,current_user=Depends(get_current_user)):

    for product in products:
        if product["id"] == product_id:

            inventory_agent.delete_product_cache(product_id)
            products.remove(product)

            return {
                "message": "Product deleted successfully"
            }

    raise HTTPException(
        status_code=404,
        detail="Product not found"
    )
