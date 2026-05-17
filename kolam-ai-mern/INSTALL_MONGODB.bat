@echo off
echo ========================================
echo   MongoDB Installation for Kolam AI
echo ========================================
echo.

REM Check if MongoDB is already installed
where mongod >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB is already installed!
    mongod --version
    echo.
    goto :START_MONGO
)

echo [INFO] MongoDB not found. Installing MongoDB...
echo.

REM Check if Chocolatey is installed
where choco >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
    echo [INFO] Chocolatey not found. Installing Chocolatey first...
    echo [INFO] This requires Administrator privileges.
    echo.
    
    powershell -NoProfile -ExecutionPolicy Bypass -Command "Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))"
    
    if %ERRORLEVEL% NEQ 0 (
        echo [ERROR] Failed to install Chocolatey
        echo [INFO] Please install MongoDB manually from: https://www.mongodb.com/try/download/community
        pause
        exit /b 1
    )
    
    echo [OK] Chocolatey installed successfully!
    echo.
)

echo [INFO] Installing MongoDB using Chocolatey...
choco install mongodb -y

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to install MongoDB via Chocolatey
    echo.
    echo [INFO] Alternative: Download and install manually
    echo [INFO] Visit: https://www.mongodb.com/try/download/community
    echo.
    pause
    exit /b 1
)

echo [OK] MongoDB installed successfully!
echo.

:START_MONGO
echo ========================================
echo   Starting MongoDB Service
echo ========================================
echo.

REM Create MongoDB data directory
if not exist "C:\data\db" (
    echo [INFO] Creating MongoDB data directory...
    mkdir "C:\data\db"
    echo [OK] Data directory created: C:\data\db
)

REM Try to start MongoDB as a service
net start MongoDB >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB service started successfully!
    goto :SUCCESS
)

REM If service doesn't exist, try to start mongod directly
echo [INFO] Starting MongoDB manually...
start "MongoDB Server" mongod --dbpath "C:\data\db"

timeout /t 3 >nul

REM Check if MongoDB is running
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB is now running!
    goto :SUCCESS
) else (
    echo [WARNING] Could not verify if MongoDB started
    echo [INFO] Please check if MongoDB is running manually
)

:SUCCESS
echo.
echo ========================================
echo   MongoDB Setup Complete!
echo ========================================
echo.
echo MongoDB should now be running on: mongodb://localhost:27017
echo.
echo To verify, open a new terminal and run:
echo   mongosh
echo.
pause
exit /b 0
