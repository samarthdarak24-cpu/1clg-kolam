@echo off
echo ========================================
echo   Kolam Platform - Enhanced Edition
echo ========================================
echo.

REM Check if virtual environment exists
if exist "enva\Scripts\activate.bat" (
    echo [1/3] Activating virtual environment...
    call enva\Scripts\activate.bat
    
    echo [2/3] Checking Streamlit installation...
    streamlit --version >nul 2>&1
    if errorlevel 1 (
        echo Streamlit not found. Installing dependencies...
        pip install -r requirements.txt
    )
    
    echo [3/3] Starting Streamlit app...
    echo.
    echo Opening browser at http://localhost:8501
    echo Press Ctrl+C to stop the server
    echo.
    streamlit run app.py
) else (
    echo Virtual environment not found!
    echo.
    echo Please follow these steps:
    echo 1. Delete the 'enva' folder
    echo 2. Run: python -m venv enva
    echo 3. Run: enva\Scripts\activate.bat
    echo 4. Run: pip install -r requirements.txt
    echo 5. Run this script again
    echo.
    echo Or read RUN_PROJECT.md for detailed instructions
    pause
)
