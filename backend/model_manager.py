"""
Kolam AI Studio — Model Management System
==========================================
Manages deep learning model lifecycles, memory profiles, CPU/GPU setups,
and dynamic weight loading to avoid VRAM overfills.
"""

import os
import gc
import sys
from typing import Dict, Any, Optional

# Check for PyTorch availability
try:
    import torch
    TORCH_AVAILABLE = True
except ImportError:
    TORCH_AVAILABLE = False


class ModelManager:
    _instance = None
    
    def __new__(cls, *args, **kwargs):
        if cls._instance is None:
            cls._instance = super(ModelManager, cls).__new__(cls)
            cls._instance._initialized = False
        return cls._instance

    def __init__(self):
        if getattr(self, "_initialized", False):
            return
            
        self.active_models: Dict[str, Any] = {}
        self.device = self._detect_device()
        self._initialized = True
        print(f"[ModelManager] Centralized AI Engine initialized on: {self.device.upper()}")

    def _detect_device(self) -> str:
        """Determines active hardware accelerator (CUDA/CPU)."""
        if not TORCH_AVAILABLE:
            return "cpu"
        if torch.cuda.is_available():
            return "cuda"
        return "cpu"

    def get_device(self) -> str:
        return self.device

    def get_torch_dtype(self):
        """Returns standard precision type according to device."""
        if not TORCH_AVAILABLE:
            return None
        return torch.float16 if self.device == "cuda" else torch.float32

    def load_model(self, name: str, loader_fn) -> Any:
        """Loads a model weight checklist dynamically to limit VRAM peaks."""
        if name in self.active_models:
            print(f"[ModelManager] Model '{name}' already cached in memory.")
            return self.active_models[name]

        # Check memory before loading
        self.optimize_memory()
        
        try:
            print(f"[ModelManager] Dynamic loading model: '{name}'...")
            model = loader_fn()
            self.active_models[name] = model
            return model
        except Exception as e:
            print(f"[ModelManager] Error loading model '{name}': {e}")
            return None

    def unload_model(self, name: str) -> bool:
        """Purges model from registry and flushes PyTorch CUDA cache."""
        if name in self.active_models:
            print(f"[ModelManager] Unloading model '{name}'...")
            del self.active_models[name]
            self.optimize_memory()
            return True
        return False

    def optimize_memory(self):
        """Flushes Python GC and PyTorch CUDA cache to free up VRAM."""
        gc.collect()
        if TORCH_AVAILABLE and self.device == "cuda":
            torch.cuda.empty_cache()
            torch.cuda.ipc_collect()

    def get_telemetry(self) -> Dict[str, Any]:
        """Exposes raw system memory metrics for the dashboard's health charts."""
        telemetry = {
            "device": self.device,
            "torch_available": TORCH_AVAILABLE,
            "active_models_list": list(self.active_models.keys()),
            "allocated_vram_mb": 0.0,
            "cached_vram_mb": 0.0,
            "ram_info": "Standard Allocation"
        }
        
        if TORCH_AVAILABLE and self.device == "cuda":
            telemetry["allocated_vram_mb"] = round(torch.cuda.memory_allocated() / (1024 * 1024), 2)
            telemetry["cached_vram_mb"] = round(torch.cuda.memory_reserved() / (1024 * 1024), 2)
            telemetry["gpu_name"] = torch.cuda.get_device_name(0)

        # Get system RAM info if psutil is present
        try:
            import psutil
            mem = psutil.virtual_memory()
            telemetry["system_ram_total_gb"] = round(mem.total / (1024**3), 2)
            telemetry["system_ram_used_gb"] = round(mem.used / (1024**3), 2)
            telemetry["system_ram_percent"] = mem.percent
        except ImportError:
            pass

        return telemetry


# Global Singleton Reference
model_manager = ModelManager()
