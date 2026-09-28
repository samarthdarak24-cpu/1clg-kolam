#!/usr/bin/env bash

# Kolam AI Studio — Unix/Linux Installer
# ======================================

set -e # Exit immediately on error

echo "======================================================================"
echo "         KOLAM AI STUDIO - UNIX/LINUX SYSTEM INSTALLER"
echo "======================================================================"
echo

# 1. Verify python3 presence
if ! command -v python3 &> /dev/null; then
    echo "[ERROR] python3 is not installed or not in PATH."
    exit 1
fi

# 2. Detect CUDA GPU capability
echo "[SYSTEM] Scanning hardware for CUDA GPU compatibility..."
if command -v nvcc &> /dev/null || command -v nvidia-smi &> /dev/null; then
    echo "[CUDA FOUND] CUDA accelerator detected! Running GPU-enabled setup."
    CUDA_ENV=1
else
    echo "[CPU MODE] CUDA hardware not detected. Running standard CPU fallback."
    CUDA_ENV=0
fi

# 3. Setup Python Backend Virtual Environment
echo
echo "[BACKEND] Creating Python virtual environment 'enva'..."
cd backend
python3 -m venv enva
source enva/bin/activate

echo "[BACKEND] Upgrading pip and build tools..."
pip install --upgrade pip setuptools wheel

if [ $CUDA_ENV -eq 1 ]; then
    echo "[BACKEND] Installing PyTorch with CUDA 12.1 support..."
    pip install torch torchvision torchaudio --index-url https://download.pytorch.org/whl/cu121
else
    echo "[BACKEND] Installing standard CPU PyTorch..."
    pip install torch torchvision torchaudio
fi

echo "[BACKEND] Installing core deep-learning requirements..."
pip install -r requirements.txt

echo "[BACKEND] Installing specialty packages (Ultralytics YOLO, Diffusers, SAM, PyG)..."
pip install ultralytics diffusers transformers segment-anything
pip install torch-scatter torch-sparse torch-cluster torch-spline-conv torch-geometric -f https://data.pyg.org/whl/torch-2.0.0+cpu.html

cd ..

# 4. Setup Node/MERN dependencies
echo
echo "[FRONTEND] Provisioning Express backend dependencies..."
cd kolam-ai-mern
npm install

echo "[FRONTEND] Provisioning React client dependencies..."
cd client
npm install

echo
echo "======================================================================"
echo "               INSTALLATION AND INTEGRATION COMPLETE!"
echo "======================================================================"
echo "To start:"
echo "  1. Activate backend env: source backend/enva/bin/activate"
echo "  2. Start FastAPI server: python backend/main.py"
echo "  3. Start Express server: npm run dev (inside kolam-ai-mern)"
echo "  4. Start React client:   npm start (inside kolam-ai-mern/client)"
echo "======================================================================"
