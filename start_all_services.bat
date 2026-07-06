@echo off
echo ========================================
echo Starting EComAI Platform Services
echo ========================================
echo.

echo Checking if MongoDB and Redis are running...
echo.

REM Check MongoDB
echo Testing MongoDB connection...
mongosh --eval "db.version()" --quiet >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] MongoDB is not running!
    echo Please start MongoDB first:
    echo   docker run -d -p 27017:27017 --name mongodb mongo:latest
    echo.
) else (
    echo [OK] MongoDB is running
)

REM Check Redis
echo Testing Redis connection...
redis-cli ping >nul 2>&1
if %errorlevel% neq 0 (
    echo [WARNING] Redis is not running!
    echo Please start Redis first:
    echo   docker run -d -p 6379:6379 --name redis redis:latest
    echo.
) else (
    echo [OK] Redis is running
)

echo.
echo ========================================
echo Starting Backend Services...
echo ========================================
echo.

REM Start Main API (Port 8080)
echo Starting Main API Gateway on port 8080...
start "Main API Gateway" cmd /k "cd backend\main-api && venv\Scripts\activate && uvicorn app.main:app --reload --port 8080"
timeout /t 3 >nul

REM Start Customer Service Agent (Port 8000)
echo Starting Customer Service Agent on port 8000...
start "Customer Service Agent" cmd /k "cd backend\agent ^_\anti (2)\anti\customer-service-agent && venv\Scripts\activate && uvicorn app.main:app --reload --port 8000"
timeout /t 3 >nul

REM Start Inventory Agent (Port 8001)
echo Starting Inventory Agent on port 8001...
start "Inventory Agent" cmd /k "cd backend\agent ^_\inventory-agent\inventory-agent\backend && venv\Scripts\activate && uvicorn app.api.v1.main:app --reload --port 8001"
timeout /t 3 >nul

REM Start Marketing Agent (Port 8002)
echo Starting Marketing Agent on port 8002...
start "Marketing Agent" cmd /k "cd backend\agent ^_\agent && venv\Scripts\activate && uvicorn app.main:app --reload --port 8002"
timeout /t 3 >nul

echo.
echo ========================================
echo Starting Frontend...
echo ========================================
echo.

REM Start Frontend (Port 3000)
echo Starting Next.js Frontend on port 3000...
start "Frontend - Next.js" cmd /k "cd frontend && npm run dev"

echo.
echo ========================================
echo All Services Started!
echo ========================================
echo.
echo Services are starting in separate windows:
echo   - Main API Gateway: http://localhost:8080
echo   - Customer Service Agent: http://localhost:8000
echo   - Inventory Agent: http://localhost:8001
echo   - Marketing Agent: http://localhost:8002
echo   - Frontend: http://localhost:3000
echo.
echo API Documentation: http://localhost:8080/docs
echo.
echo Press any key to exit this window...
pause >nul