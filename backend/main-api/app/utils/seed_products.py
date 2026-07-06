"""
Seed product data from the local fashion dataset into MongoDB.

The dataset is a Myntra-style CSV with local product images. This script keeps
the storefront India-focused by generating INR prices, marketplace metadata,
and static image URLs from the real rows instead of the old dollar mock data.
"""
import asyncio
import csv
import hashlib
import os
import random
import shutil
from collections import defaultdict
from datetime import datetime
from pathlib import Path
from typing import Dict, Iterable, Optional

from motor.motor_asyncio import AsyncIOMotorClient

MONGODB_URL = os.getenv("MONGODB_URL", "mongodb://localhost:27017")
DB_NAME = os.getenv("MONGODB_DB_NAME", "ecommerce_db")
PRODUCT_LIMIT = int(os.getenv("DATASET_PRODUCT_LIMIT", "240"))

BACKEND_DIR = Path(__file__).resolve().parents[3]
DATASET_DIR = BACKEND_DIR / "dataset" / "data"
DATASET_CSV = DATASET_DIR / "fashion.csv"
UPLOAD_DIR = BACKEND_DIR / "main-api" / "uploads" / "products" / "fashion"
UPLOAD_DIR.mkdir(parents=True, exist_ok=True)

GENDER_WORDS = {"Men", "Women", "Boys", "Girls", "Unisex"}

PRICE_BY_TYPE = {
    "Tshirts": 799,
    "Tops": 899,
    "Shirts": 1299,
    "Dresses": 1699,
    "Jeans": 2199,
    "Shorts": 899,
    "Capris": 999,
    "Skirts": 1099,
    "Leggings": 699,
    "Kurtas": 1499,
    "Salwar": 1599,
    "Casual Shoes": 2499,
    "Sports Shoes": 3499,
    "Formal Shoes": 2999,
    "Heels": 2299,
    "Flats": 1299,
    "Sandals": 1499,
    "Sports Sandals": 1799,
    "Flip Flops": 699,
    "Socks": 249,
}

PRICE_BY_SUBCATEGORY = {
    "Topwear": 999,
    "Bottomwear": 1299,
    "Shoes": 2799,
    "Sandal": 1499,
    "Flip Flops": 699,
    "Dress": 1699,
    "Apparel Set": 1899,
    "Innerwear": 499,
}

CATEGORY_BY_DATA = {
    "men": "Men Fashion",
    "women": "Women Fashion",
    "kids": "Kids Fashion",
    "footwear": "Footwear",
    "sports": "Sportswear",
    "ethnic": "Ethnic Wear",
}


def classify_category(row: Dict[str, str]) -> str:
    if row["Usage"] == "Ethnic":
        return CATEGORY_BY_DATA["ethnic"]
    if row["Usage"] == "Sports":
        return CATEGORY_BY_DATA["sports"]
    if row["Category"] == "Footwear":
        return CATEGORY_BY_DATA["footwear"]
    if row["Gender"] in {"Boys", "Girls"}:
        return CATEGORY_BY_DATA["kids"]
    if row["Gender"] == "Men":
        return CATEGORY_BY_DATA["men"]
    if row["Gender"] == "Women":
        return CATEGORY_BY_DATA["women"]
    return "Indian Fashion"


def stable_number(value: str, modulo: int) -> int:
    digest = hashlib.sha1(value.encode("utf-8")).hexdigest()
    return int(digest[:8], 16) % modulo


def infer_brand(title: str, gender: str) -> str:
    words = title.split()
    if gender in words:
        index = words.index(gender)
        return " ".join(words[:index]).strip() or words[0]
    return " ".join(words[:2]).strip() if len(words) > 1 else title


def build_price(row: Dict[str, str]) -> tuple[int, int]:
    base = PRICE_BY_TYPE.get(row["ProductType"]) or PRICE_BY_SUBCATEGORY.get(row["SubCategory"]) or 999
    gender_adjustment = {"Men": 250, "Women": 200, "Boys": -100, "Girls": -100}.get(row["Gender"], 0)
    usage_adjustment = {"Sports": 450, "Formal": 350, "Ethnic": 300, "Party": 500}.get(row["Usage"], 0)
    variation = stable_number(row["ProductId"], 9) * 50
    price = max(199, base + gender_adjustment + usage_adjustment + variation)
    discount_percent = 12 + stable_number(row["ProductId"] + "discount", 18)
    original_price = int(round(price / (1 - discount_percent / 100), -1))
    return price, original_price


def local_dataset_image(row: Dict[str, str]) -> Optional[Path]:
    image_name = row.get("Image") or f"{row['ProductId']}.jpg"
    image_path = (
        DATASET_DIR
        / row["Category"]
        / row["Gender"]
        / "Images"
        / "images_with_product_ids"
        / image_name
    )
    return image_path if image_path.exists() else None


def copy_image(row: Dict[str, str]) -> str:
    image_path = local_dataset_image(row)
    if image_path:
        gender_dir = UPLOAD_DIR / row["Gender"].lower()
        gender_dir.mkdir(parents=True, exist_ok=True)
        target = gender_dir / image_path.name
        if not target.exists():
            shutil.copy2(image_path, target)
        return f"/uploads/products/fashion/{row['Gender'].lower()}/{target.name}"

    image_url = row.get("ImageURL", "").strip()
    if image_url.startswith("http://"):
        image_url = "https://" + image_url.removeprefix("http://")
    return image_url or "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=500&h=500&fit=crop"


def product_features(row: Dict[str, str]) -> list[str]:
    return [
        f"Original {row['Usage'].lower()} style from the local fashion dataset",
        f"{row['Colour']} {row['ProductType'].lower()} for {row['Gender'].lower()}",
        "Quality checked for marketplace listing",
        "Eligible for standard India delivery",
    ]


def product_document(row: Dict[str, str]) -> Dict:
    brand = infer_brand(row["ProductTitle"], row["Gender"])
    price, original_price = build_price(row)
    product_id = row["ProductId"]
    category_name = classify_category(row)
    tags = [
        category_name,
        row["Gender"],
        row["Category"],
        row["SubCategory"],
        row["ProductType"],
        row["Colour"],
        row["Usage"],
        brand,
    ]

    return {
        "name": row["ProductTitle"],
        "description": (
            f"{row['ProductTitle']} from the Indian fashion dataset. "
            f"A {row['Colour'].lower()} {row['ProductType'].lower()} for {row['Gender'].lower()}, "
            f"suited for {row['Usage'].lower()} wear."
        ),
        "price": price,
        "original_price": original_price,
        "category": category_name,
        "brand": brand,
        "sku": f"MYN-{product_id}",
        "tags": list(dict.fromkeys(tag for tag in tags if tag)),
        "images": [copy_image(row)],
        "specifications": {
            "Gender": row["Gender"],
            "Department": row["Category"],
            "Subcategory": row["SubCategory"],
            "Product Type": row["ProductType"],
            "Colour": row["Colour"],
            "Usage": row["Usage"],
            "Dataset Product ID": product_id,
        },
        "features": product_features(row),
        "stock": 15 + stable_number(product_id + "stock", 86),
        "is_active": True,
        "rating": round(3.8 + stable_number(product_id + "rating", 13) / 10, 1),
        "review_count": 12 + stable_number(product_id + "reviews", 480),
        "dataset_source": "fashion.csv",
        "dataset_product_id": product_id,
        "created_at": datetime.utcnow(),
        "updated_at": datetime.utcnow(),
    }


def read_balanced_rows() -> Iterable[Dict[str, str]]:
    if not DATASET_CSV.exists():
        raise FileNotFoundError(f"Dataset CSV not found: {DATASET_CSV}")

    with DATASET_CSV.open(newline="", encoding="utf-8") as csv_file:
        rows = [
            row for row in csv.DictReader(csv_file)
            if row.get("ProductId") and row.get("ProductTitle") and row.get("Gender") in GENDER_WORDS
        ]

    grouped: dict[tuple[str, str], list[Dict[str, str]]] = defaultdict(list)
    for row in rows:
        grouped[(row["Gender"], row["ProductType"])].append(row)

    rng = random.Random(42)
    for group_rows in grouped.values():
        rng.shuffle(group_rows)

    selected: list[Dict[str, str]] = []
    while len(selected) < PRODUCT_LIMIT and grouped:
        exhausted = []
        for key, group_rows in grouped.items():
            if group_rows and len(selected) < PRODUCT_LIMIT:
                selected.append(group_rows.pop())
            if not group_rows:
                exhausted.append(key)
        for key in exhausted:
            grouped.pop(key, None)

    return selected


async def seed_products():
    """Seed products from the checked dataset into MongoDB."""
    client = AsyncIOMotorClient(MONGODB_URL)
    db = client[DB_NAME]
    products_collection = db.products

    print("Starting product seeding from fashion.csv...")
    print(f"Dataset CSV: {DATASET_CSV}")
    print(f"Upload directory: {UPLOAD_DIR}")
    print(f"Product limit: {PRODUCT_LIMIT}")

    rows = list(read_balanced_rows())
    products_created = 0
    products_updated = 0

    stale_result = await products_collection.delete_many({
        "$or": [
            {"sku": {"$regex": "^(JEA|TSH|SOF|TV)"}},
            {"category": {"$in": ["Fashion", "Electronics", "Home & Living"]}},
        ],
        "dataset_source": {"$exists": False},
    })
    if stale_result.deleted_count:
        print(f"Removed {stale_result.deleted_count} stale mock products before dataset seeding.")

    for row in rows:
        product = product_document(row)
        result = await products_collection.update_one(
            {"sku": product["sku"]},
            {"$set": product},
            upsert=True,
        )
        if result.upserted_id:
            products_created += 1
        else:
            products_updated += 1

    print(
        f"\nSeeding completed. Created {products_created} products, "
        f"updated {products_updated} products from {len(rows)} checked dataset rows."
    )
    client.close()


if __name__ == "__main__":
    asyncio.run(seed_products())
