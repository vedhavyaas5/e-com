@echo off
echo ========================================
echo EComAI Backend Setup Script
echo ========================================
echo.

echo Step 1: Creating virtual environment...
python -m venv venv
if %errorlevel% neq 0 (
    echo Failed to create virtual environment
    pause
    exit /b 1
)
echo ✓ Virtual environment created
echo.

echo Step 2: Activating virtual environment...
call venv\Scripts\activate
echo ✓ Virtual environment activated
echo.

echo Step 3: Installing dependencies...
pip install -r requirements.txt
if %errorlevel% neq 0 (
    echo Failed to install dependencies
    pause
    exit /b 1
)
echo ✓ Dependencies installed
echo.

echo Step 4: Checking MongoDB connection...
python -c "from pymongo import MongoClient; client = MongoClient('mongodb://localhost:27017', serverSelectionTimeoutMS=2000); client.server_info(); print('✓ MongoDB connected')"
if %errorlevel% neq 0 (
    echo.
    echo [WARNING] Cannot connect to MongoDB!
    echo Please ensure MongoDB is running on localhost:27017
    echo.
    echo To start MongoDB with Docker:
    echo   docker run -d -p 27017:27017 --name mongodb mongo:latest
    echo.
    pause
)

echo.
echo Step 5: Initializing database...
python init_database.py
if %errorlevel% neq 0 (
    echo Database initialization completed with warnings
) else (
    echo ✓ Database initialized successfully
)
echo.

echo ========================================
echo Setup Complete!
echo ========================================
echo.
echo To start the API server, run:
echo   venv\Scripts\activate
echo   uvicorn app.main:app --reload --port 8080
echo.
echo API will be available at: http://localhost:8080
echo API Documentation: http://localhost:8080/docs
echo.
pause