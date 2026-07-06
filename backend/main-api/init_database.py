"""
Complete database initialization script
Runs all seeding scripts in order
"""
import asyncio
import sys
from pathlib import Path

# Add app directory to Python path
sys.path.insert(0, str(Path(__file__).parent))

from app.utils.seed_categories import seed_categories
from app.utils.seed_products import seed_products

async def init_database():
    """Initialize database with all seed data"""
    print("="*60)
    print("EComAI Database Initialization")
    print("="*60)
    print()
    
    try:
        # Seed categories first
        print("Step 1: Seeding Categories")
        print("-"*60)
        await seed_categories()
        print()
        
        # Seed products
        print("Step 2: Seeding Products")
        print("-"*60)
        await seed_products()
        print()
        
        print("="*60)
        print("✅ Database initialization completed successfully!")
        print("="*60)
        print()
        print("Next steps:")
        print("1. Start the API server: uvicorn app.main:app --reload --port 8080")
        print("2. Create admin user via API: POST /api/auth/register")
        print("3. Access API docs: http://localhost:8080/docs")
        print()
        
    except Exception as e:
        print()
        print("="*60)
        print("❌ Error during initialization:")
        print(str(e))
        print("="*60)
        print()
        print("Please ensure:")
        print("1. MongoDB is running on localhost:27017")
        print("2. You have write permissions")
        print("3. Dataset folder exists at ../dataset/")
        print()
        sys.exit(1)

if __name__ == "__main__":
    asyncio.run(init_database())