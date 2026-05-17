@echo off
color 0A
echo ========================================
echo   KOLAM AI - Complete MERN Stack Setup
echo ========================================
echo.
echo This will install ALL required components:
echo   1. Node.js (if needed)
echo   2. MongoDB
echo   3. All NPM packages
echo   4. Python dependencies (for image processing)
echo.
echo Press any key to continue or Ctrl+C to cancel...
pause >nul
echo.

REM ========================================
REM Step 1: Check Node.js
REM ========================================
echo [STEP 1/5] Checking Node.js...
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Node.js is installed
    node --version
) else (
    echo [ERROR] Node.js not found!
    echo [INFO] Please install Node.js from: https://nodejs.org/
    echo [INFO] Download the LTS version and run this script again.
    pause
    exit /b 1
)
echo.

REM ========================================
REM Step 2: Install MongoDB
REM ========================================
echo [STEP 2/5] Installing MongoDB...
call INSTALL_MONGODB.bat
if %ERRORLEVEL% NEQ 0 (
    echo [WARNING] MongoDB installation had issues
    echo [INFO] The app will work without MongoDB (with limited features)
)
echo.

REM ========================================
REM Step 3: Install Backend Dependencies
REM ========================================
echo [STEP 3/5] Installing Backend Dependencies...
echo [INFO] This may take a few minutes...
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install backend dependencies
    pause
    exit /b 1
)
echo [OK] Backend dependencies installed!
echo.

REM ========================================
REM Step 4: Install Frontend Dependencies
REM ========================================
echo [STEP 4/5] Installing Frontend Dependencies...
echo [INFO] This may take 10-15 minutes...
cd client
call npm install
if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install frontend dependencies
    cd ..
    pause
    exit /b 1
)
cd ..
echo [OK] Frontend dependencies installed!
echo.

REM ========================================
REM Step 5: Check Python (Optional)
REM ========================================
echo [STEP 5/5] Checking Python (for image processing)...
where python >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Python is installed
    python --version
    
    echo [INFO] Installing Python image processing libraries...
    pip install opencv-python pillow numpy >nul 2>&1
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Python libraries installed!
    ) else (
        echo [WARNING] Could not install Python libraries
        echo [INFO] Image processing features may be limited
    )
) else (
    echo [INFO] Python not found (optional)
    echo [INFO] For advanced image processing, install Python from: https://www.python.org/
)
echo.

REM ========================================
REM Installation Complete
REM ========================================
echo.
echo ========================================
echo   INSTALLATION COMPLETE!
echo ========================================
echo.
echo All components are installed and ready!
echo.
echo To start the application:
echo   1. Run: npm run dev
echo   2. Open browser: http://localhost:3000
echo.
echo For detailed instructions, see START_APPLICATION.md
echo.
echo Press any key to start the application now...
pause >nul

echo.
echo Starting Kolam AI Platform...
start cmd /k "npm run dev"

echo.
echo Application is starting in a new window!
echo.
echo Backend: http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo Press any key to exit this window...
pause >nul
exit /b 0
