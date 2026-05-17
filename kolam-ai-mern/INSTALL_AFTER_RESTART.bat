@echo off
color 0A
echo ============================================================
echo    KOLAM AI - MERN STACK COMPLETE INSTALLATION
echo ============================================================
echo.
echo This will install ALL required dependencies for MERN stack
echo.
pause

echo.
echo [STEP 1/4] Verifying Node.js installation...
echo ============================================================
node --version
if %errorlevel% neq 0 (
    echo ERROR: Node.js not found! Please restart your computer.
    pause
    exit /b 1
)
npm --version
echo SUCCESS: Node.js is ready!
echo.

echo [STEP 2/4] Installing Backend Dependencies...
echo ============================================================
echo Installing: express, mongoose, cors, dotenv, multer, sharp, body-parser
call npm install express mongoose cors dotenv multer sharp body-parser
call npm install --save-dev nodemon concurrently
echo SUCCESS: Backend dependencies installed!
echo.

echo [STEP 3/4] Creating React Frontend...
echo ============================================================
if exist "client" (
    echo React app already exists, skipping...
) else (
    echo Creating React app... This will take 2-3 minutes...
    call npx create-react-app client
)
echo SUCCESS: React app ready!
echo.

echo [STEP 4/4] Installing Frontend Dependencies...
echo ============================================================
cd client
call npm install react-router-dom axios
call npm install -D tailwindcss postcss autoprefixer
call npx tailwindcss init -p
cd ..
echo SUCCESS: Frontend dependencies installed!
echo.

echo ============================================================
echo    INSTALLATION COMPLETE!
echo ============================================================
echo.
echo Next steps:
echo 1. Install MongoDB from: https://www.mongodb.com/try/download/community
echo 2. Run: npm run dev
echo 3. Open: http://localhost:3000
echo.
echo Press any key to open MongoDB download page...
pause
start https://www.mongodb.com/try/download/community
