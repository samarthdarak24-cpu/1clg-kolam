@echo off
echo ========================================
echo   AI KOLAM - TESTING ALL FEATURES
echo ========================================
echo.

echo [1/10] Testing Health Check...
curl -s http://localhost:5000/api/health
echo.
echo.

echo [2/10] Testing User Registration...
curl -s -X POST http://localhost:5000/api/auth/register ^
  -H "Content-Type: application/json" ^
  -d "{\"username\":\"testuser\",\"email\":\"test@example.com\",\"password\":\"password123\"}"
echo.
echo.

echo [3/10] Testing User Login...
curl -s -X POST http://localhost:5000/api/auth/login ^
  -H "Content-Type: application/json" ^
  -d "{\"email\":\"test@example.com\",\"password\":\"password123\"}"
echo.
echo.

echo [4/10] Testing Pattern Categories...
curl -s http://localhost:5000/api/patterns/categories/list
echo.
echo.

echo [5/10] Testing Get Patterns...
curl -s http://localhost:5000/api/patterns?limit=5
echo.
echo.

echo [6/10] Testing Analysis Stats...
curl -s http://localhost:5000/api/analysis/stats
echo.
echo.

echo [7/10] Testing Generator Prompts...
curl -s http://localhost:5000/api/generator/prompts
echo.
echo.

echo [8/10] Testing Gallery...
curl -s http://localhost:5000/api/gallery?limit=5
echo.
echo.

echo [9/10] Testing Rate Limiting (will fail after 100 requests)...
echo Making 5 rapid requests...
for /L %%i in (1,1,5) do (
  curl -s http://localhost:5000/api/health > nul
  echo Request %%i completed
)
echo.

echo [10/10] Testing Invalid Endpoint (should return 404)...
curl -s http://localhost:5000/api/invalid-endpoint
echo.
echo.

echo ========================================
echo   TESTING COMPLETE!
echo ========================================
echo.
echo Check the results above for any errors.
echo All endpoints should return JSON responses.
echo.
pause
