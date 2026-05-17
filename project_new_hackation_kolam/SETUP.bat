@echo off
echo ========================================
echo   Kolam Platform - Setup Script
echo ========================================
echo.

echo This script will set up the Kolam Platform on your machine.
echo.
pause

echo [1/4] Removing old virtual environment...
if exist "enva" (
    rmdir /s /q enva
    echo Old environment removed.
) else (
    echo No old environment found.
)
echo.

echo [2/4] Creating new virtual environment...
python -m venv enva
if errorlevel 1 (
    echo ERROR: Failed to create virtual environment.
    echo Please ensure Python 3.8+ is installed.
    echo Download from: https://www.python.org/downloads/
    pause
    exit /b 1
)
echo Virtual environment created successfully.
echo.

echo [3/4] Activating virtual environment...
call enva\Scripts\activate.bat
echo.

echo [4/4] Installing dependencies...
echo This may take a few minutes...
pip install -r requirements.txt
if errorlevel 1 (
    echo ERROR: Failed to install dependencies.
    echo Please check your internet connection.
    pause
    exit /b 1
)
echo.

echo ========================================
echo   Setup Complete!
echo ========================================
echo.
echo You can now run the app with:
echo   RUN.bat
echo.
echo Or manually with:
echo   enva\Scripts\activate.bat
echo   streamlit run app.py
echo.
pause
