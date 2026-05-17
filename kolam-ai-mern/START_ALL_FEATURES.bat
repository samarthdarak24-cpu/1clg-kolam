@echo off
echo ========================================
echo   KOLAM AI STUDIO - ALL 15 FEATURES
echo ========================================
echo.
echo Starting the complete application...
echo.

echo [1/3] Checking MongoDB...
sc query MongoDB | find "RUNNING" >nul
if %errorlevel% neq 0 (
    echo MongoDB is not running. Starting MongoDB...
    net start MongoDB
) else (
    echo MongoDB is already running.
)
echo.

echo [2/3] Starting Backend Server...
start "Kolam AI Backend" cmd /k "npm run server"
timeout /t 3 >nul
echo.

echo [3/3] Starting Frontend...
start "Kolam AI Frontend" cmd /k "cd client && npm start"
echo.

echo ========================================
echo   APPLICATION STARTED SUCCESSFULLY!
echo ========================================
echo.
echo Frontend: http://localhost:3000
echo Backend:  http://localhost:5000
echo.
echo All 15 Features Available:
echo  1. Upload and Preprocess
echo  2. Pattern Detection
echo  3. Step-by-Step Guide
echo  4. Grid Analysis
echo  5. Symmetry Detection
echo  6. AI Generator
echo  7. Drawing Canvas
echo  8. Difficulty Classifier
echo  9. Color Palette
echo 10. 3D Preview
echo 11. Kolam History
echo 12. Community Gallery
echo 13. AR Try-On
echo 14. Video Generator
echo 15. PWA Offline Mode
echo.
echo Press any key to exit this window...
pause >nul
