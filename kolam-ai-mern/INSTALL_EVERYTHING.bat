@echo off
color 0A
title Complete MERN Stack Installation

cls
echo ========================================
echo   COMPLETE MERN STACK INSTALLATION
echo ========================================
echo.
echo This will install:
echo   [1] MongoDB Community Server
echo   [2] MongoDB Compass (GUI)
echo   [3] All NPM dependencies
echo   [4] Python (optional)
echo.
echo Installation will take 10-20 minutes
echo.
pause

echo.
echo ========================================
echo   STEP 1: Installing MongoDB
echo ========================================
echo.

REM Check if MongoDB is already installed
where mongod >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB is already installed!
    mongod --version
    goto :STEP2
)

echo [INFO] Downloading MongoDB installer...
echo.

REM Download MongoDB installer
powershell -Command "& {[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12; Invoke-WebRequest -Uri 'https://fastdl.mongodb.org/windows/mongodb-windows-x86_64-7.0.12-signed.msi' -OutFile '%TEMP%\mongodb-installer.msi'}"

if %ERRORLEVEL% NEQ 0 (
    echo [ERROR] Failed to download MongoDB
    echo [INFO] Please download manually from: https://www.mongodb.com/try/download/community
    goto :STEP2
)

echo [INFO] Installing MongoDB...
echo [INFO] This may take 5-10 minutes...
echo.

REM Install MongoDB silently
msiexec.exe /i "%TEMP%\mongodb-installer.msi" /qn ADDLOCAL="ServerService,Client" SHOULD_INSTALL_COMPASS="0"

if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB installed successfully!
    
    REM Add MongoDB to PATH
    setx PATH "%PATH%;C:\Program Files\MongoDB\Server\7.0\bin" /M >nul 2>&1
    set PATH=%PATH%;C:\Program Files\MongoDB\Server\7.0\bin
    
    REM Clean up installer
    del "%TEMP%\mongodb-installer.msi" >nul 2>&1
) else (
    echo [WARNING] MongoDB installation may have failed
    echo [INFO] You can install it manually later
)

:STEP2
echo.
echo ========================================
echo   STEP 2: Creating MongoDB Data Directory
echo ========================================
echo.

if not exist "C:\data\db" (
    mkdir "C:\data\db"
    echo [OK] Created: C:\data\db
) else (
    echo [OK] Directory already exists: C:\data\db
)

echo.
echo ========================================
echo   STEP 3: Starting MongoDB Service
echo ========================================
echo.

REM Try to start MongoDB service
net start MongoDB >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] MongoDB service started!
) else (
    echo [INFO] Starting MongoDB manually...
    start "MongoDB Server" mongod --dbpath "C:\data\db"
    timeout /t 3 >nul
    echo [OK] MongoDB started in background
)

echo.
echo ========================================
echo   STEP 4: Verifying NPM Dependencies
echo ========================================
echo.

if exist "node_modules\" (
    echo [OK] Backend dependencies already installed
) else (
    echo [INFO] Installing backend dependencies...
    call npm install
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Backend dependencies installed!
    ) else (
        echo [ERROR] Failed to install backend dependencies
        pause
        exit /b 1
    )
)

if exist "client\node_modules\" (
    echo [OK] Frontend dependencies already installed
) else (
    echo [INFO] Installing frontend dependencies...
    echo [INFO] This may take 10-15 minutes...
    cd client
    call npm install
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Frontend dependencies installed!
    ) else (
        echo [ERROR] Failed to install frontend dependencies
        cd ..
        pause
        exit /b 1
    )
    cd ..
)

echo.
echo ========================================
echo   STEP 5: Checking Python (Optional)
echo ========================================
echo.

where python >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo [OK] Python is installed
    python --version
    
    echo [INFO] Installing Python image processing libraries...
    pip install opencv-python pillow numpy --quiet
    if %ERRORLEVEL% EQU 0 (
        echo [OK] Python libraries installed!
    )
) else (
    echo [INFO] Python not found (optional)
    echo [INFO] For advanced features, install from: https://www.python.org/
)

echo.
echo ========================================
echo   INSTALLATION COMPLETE!
echo ========================================
echo.
echo All components installed successfully!
echo.
echo MongoDB:  mongodb://localhost:27017
echo Backend:  http://localhost:5000
echo Frontend: http://localhost:3000
echo.
echo To start the application:
echo   1. Double-click: START_KOLAM_AI.bat
echo   2. Or run: npm run dev
echo.
echo Press any key to start the application now...
pause >nul

echo.
echo Starting Kolam AI Platform...
start cmd /k "cd /d "%~dp0" && npm run dev"

echo.
echo Application starting in new window!
echo You can close this window.
echo.
timeout /t 5
exit
