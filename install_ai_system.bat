@echo off
title Kolam AI Studio — Unified Systems Installer
color 0b

echo ======================================================================
echo          KOLAM AI STUDIO - CENTRALIZED SYSTEMS INSTALLER
echo ======================================================================
echo.

:: 1. Verify Python Presence
python --version >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Python is not installed or not in your PATH.
    echo Please install Python 3.10 and try again.
    pause
    exit /b 1
)

:: 2. Detect NVIDIA CUDA Acceleration
echo [SYSTEM] Scanning local hardware for CUDA GPU compatibility...
where nvcc >nul 2>&1
if %errorlevel% == 0 (
    echo [CUDA FOUND] Active GPU CUDA toolkit detected! Setting up hardware GPU pipelines.
    set CUDA_ENV=1
) else (
    nvidia-smi >nul 2>&1
    if %errorlevel% == 0 (
        echo [CUDA FOUND] NVIDIA drivers detected via nvidia-smi. Setting up GPU support.
        set CUDA_ENV=1
    ) else (
        echo [CPU MODE] No CUDA hardware detected. System will configure CPU fallbacks.
        set CUDA_ENV=0
    )
)

:: 3. Setup Python Backend Virtual Environment
echo.
echo [BACKEND] Creating python virtual environment 'enva' inside backend...
cd backend
python -m venv enva
call enva\Scripts\activate

echo [BACKEND] Upgrading pip and tooling...
python -m pip install --upgrade pip setuptools wheel

if %CUDA_ENV% == 1 (
    echo [BACKEND] Installing PyTorch with GPU CUDA 12.1 support...
    pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
) else (
    echo [BACKEND] Installing standard CPU PyTorch...
    pip install torch torchvision torchaudio
)

echo [BACKEND] Installing core deep-learning requirements...
pip install -r requirements.txt

echo [BACKEND] Installing specialty packages (Ultralytics YOLO, Diffusers, SAM, PyG)...
pip install ultralytics diffusers transformers segment-anything
pip install torch-scatter torch-sparse torch-cluster torch-spline-conv torch-geometric -f https://data.pyg.org/whl/torch-2.0.0+cpu.html

cd ..

:: 4. Setup Node/MERN dependencies
echo.
echo [FRONTEND] Provisioning Express backend dependencies...
cd kolam-ai-mern
call npm install

echo [FRONTEND] Provisioning React client dependencies...
cd client
call npm install

echo.
echo ======================================================================
echo                INSTALLATION AND INTEGRATION COMPLETE!
echo ======================================================================
echo To start:
echo   1. Active backend env and run: python backend/main.py
echo   2. Run Express: npm run dev (inside kolam-ai-mern)
echo   3. Run React client: npm start (inside kolam-ai-mern/client)
echo ======================================================================
pause
