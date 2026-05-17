@echo off
color 0B
echo ========================================
echo   System Requirements Check
echo ========================================
echo.

set ALL_OK=1

REM Check Node.js
echo [1] Checking Node.js...
where node >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     [OK] Node.js installed
    node --version
) else (
    echo     [X] Node.js NOT installed
    echo     Download from: https://nodejs.org/
    set ALL_OK=0
)
echo.

REM Check NPM
echo [2] Checking NPM...
where npm >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     [OK] NPM installed
    npm --version
) else (
    echo     [X] NPM NOT installed
    set ALL_OK=0
)
echo.

REM Check MongoDB
echo [3] Checking MongoDB...
where mongod >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     [OK] MongoDB installed
    mongod --version | findstr "version"
) else (
    echo     [!] MongoDB NOT installed (optional but recommended)
    echo     Download from: https://www.mongodb.com/try/download/community
)
echo.

REM Check if MongoDB is running
echo [4] Checking if MongoDB is running...
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if %ERRORLEVEL% EQU 0 (
    echo     [OK] MongoDB is running
) else (
    echo     [!] MongoDB is NOT running
    echo     Run: mongod --dbpath C:\data\db
)
echo.

REM Check Python (optional)
echo [5] Checking Python (optional)...
where python >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     [OK] Python installed
    python --version
) else (
    echo     [!] Python NOT installed (optional for advanced features)
    echo     Download from: https://www.python.org/
)
echo.

REM Check backend dependencies
echo [6] Checking Backend Dependencies...
if exist "node_modules\" (
    echo     [OK] Backend node_modules found
) else (
    echo     [X] Backend dependencies NOT installed
    echo     Run: npm install
    set ALL_OK=0
)
echo.

REM Check frontend dependencies
echo [7] Checking Frontend Dependencies...
if exist "client\node_modules\" (
    echo     [OK] Frontend node_modules found
) else (
    echo     [X] Frontend dependencies NOT installed
    echo     Run: cd client ^& npm install
    set ALL_OK=0
)
echo.

REM Check ports
echo [8] Checking if ports are available...
netstat -ano | findstr ":5000" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     [!] Port 5000 is in use (backend may already be running)
) else (
    echo     [OK] Port 5000 is available
)

netstat -ano | findstr ":3000" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     [!] Port 3000 is in use (frontend may already be running)
) else (
    echo     [OK] Port 3000 is available
)
echo.

REM Summary
echo ========================================
if %ALL_OK% EQU 1 (
    echo   STATUS: READY TO RUN!
    echo ========================================
    echo.
    echo All required components are installed.
    echo You can start the application with: npm run dev
) else (
    echo   STATUS: MISSING REQUIREMENTS
    echo ========================================
    echo.
    echo Please install missing components.
    echo Run: INSTALL_ALL_REQUIREMENTS.bat
)
echo.
pause
exit /b 0
