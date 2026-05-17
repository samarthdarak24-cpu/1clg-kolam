@echo off
echo ========================================
echo Kolam AI MERN Stack Auto-Installer
echo ========================================
echo.

REM Check if Node.js is installed
echo [1/5] Checking Node.js installation...
node --version >nul 2>&1
if %errorlevel% neq 0 (
    echo ERROR: Node.js is not installed!
    echo.
    echo Please install Node.js from: https://nodejs.org/
    echo Download the LTS version and run the installer.
    echo.
    pause
    start https://nodejs.org/
    exit /b 1
)
echo SUCCESS: Node.js is installed
node --version
npm --version
echo.

REM Check if MongoDB is installed
echo [2/5] Checking MongoDB installation...
mongod --version >nul 2>&1
if %errorlevel% neq 0 (
    echo WARNING: MongoDB is not installed or not in PATH
    echo.
    echo Please install MongoDB from: https://www.mongodb.com/try/download/community
    echo.
    pause
    start https://www.mongodb.com/try/download/community
) else (
    echo SUCCESS: MongoDB is installed
    mongod --version
)
echo.

REM Install backend dependencies
echo [3/5] Installing backend dependencies...
echo This may take a few minutes...
call npm install
if %errorlevel% neq 0 (
    echo ERROR: Failed to install backend dependencies
    pause
    exit /b 1
)
echo SUCCESS: Backend dependencies installed
echo.

REM Create React app if not exists
echo [4/5] Setting up React frontend...
if not exist "client" (
    echo Creating React app...
    call npx create-react-app client
    if %errorlevel% neq 0 (
        echo ERROR: Failed to create React app
        pause
        exit /b 1
    )
)
echo SUCCESS: React app ready
echo.

REM Install frontend dependencies
echo [5/5] Installing frontend dependencies...
cd client
call npm install react-router-dom axios
call npm install -D tailwindcss postcss autoprefixer
call npx tailwindcss init -p
cd ..
echo SUCCESS: Frontend dependencies installed
echo.

echo ========================================
echo Installation Complete!
echo ========================================
echo.
echo Next steps:
echo 1. Make sure MongoDB is running
echo 2. Run: npm run dev
echo 3. Open: http://localhost:3000
echo.
pause
