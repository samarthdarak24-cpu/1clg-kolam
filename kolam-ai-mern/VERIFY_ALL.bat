@echo off
color 0A
title Complete Installation Verification

cls
echo ========================================
echo   COMPLETE INSTALLATION VERIFICATION
echo ========================================
echo.

echo [1] Node.js:
node --version
echo.

echo [2] NPM:
npm --version
echo.

echo [3] MongoDB:
"C:\Program Files\MongoDB\Server\8.3\bin\mongod.exe" --version | findstr "version"
echo.

echo [4] Python:
python --version
echo.

echo [5] Pip:
pip --version
echo.

echo [6] Git:
git --version
echo.

echo [7] MongoDB Compass:
if exist "C:\Program Files\MongoDB Compass\MongoDBCompass.exe" (
    echo     [OK] Installed
) else (
    echo     [X] Not found
)
echo.

echo [8] Postman:
if exist "%LOCALAPPDATA%\Postman\Postman.exe" (
    echo     [OK] Installed
) else (
    echo     [X] Not found
)
echo.

echo [9] VS Code:
code --version 2>nul
if %ERRORLEVEL% EQU 0 (
    echo     [OK] Installed
) else (
    echo     [X] Not found
)
echo.

echo [10] Backend Dependencies:
if exist "node_modules\" (
    echo     [OK] Installed
) else (
    echo     [X] Not installed
)
echo.

echo [11] Frontend Dependencies:
if exist "client\node_modules\" (
    echo     [OK] Installed
) else (
    echo     [X] Not installed
)
echo.

echo [12] MongoDB Running:
tasklist /FI "IMAGENAME eq mongod.exe" 2>NUL | find /I /N "mongod.exe">NUL
if %ERRORLEVEL% EQU 0 (
    echo     [OK] Running
) else (
    echo     [!] Not running
)
echo.

echo [13] Application Servers:
netstat -ano | findstr ":3000" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     Frontend (3000): [OK] Running
) else (
    echo     Frontend (3000): [!] Not running
)

netstat -ano | findstr ":5000" >nul 2>&1
if %ERRORLEVEL% EQU 0 (
    echo     Backend (5000):  [OK] Running
) else (
    echo     Backend (5000):  [!] Not running
)
echo.

echo ========================================
echo   VERIFICATION COMPLETE
echo ========================================
echo.
echo All components checked!
echo.
echo To start the application:
echo   npm run dev
echo.
echo To open MongoDB Compass:
echo   start "" "C:\Program Files\MongoDB Compass\MongoDBCompass.exe"
echo.
echo To open Postman:
echo   start postman
echo.
pause
