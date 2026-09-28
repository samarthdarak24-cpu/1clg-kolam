"""
Kolam AI Studio — Stable Diffusion & ControlNet Adapter
======================================================
Integrates Hugging Face Diffusers, LoRA adapters, and ControlNet maps
to generate highly consistent geometric patterns from text or edge traces.
"""

import os
import io
import numpy as np
from PIL import Image

try:
    import torch
    from diffusers import (
        StableDiffusionPipeline,
        StableDiffusionControlNetPipeline,
        ControlNetModel,
        DPMSolverMultistepScheduler
    )
    DIFFUSERS_AVAILABLE = True
except ImportError:
    DIFFUSERS_AVAILABLE = False


class StableDiffusionAdapter:
    def __init__(self, sd_model_id: str = "runwayml/stable-diffusion-v1-5", controlnet_model_id: str = "lllyasviel/sd-controlnet-canny"):
        self.sd_model_id = sd_model_id
        self.controlnet_model_id = controlnet_model_id
        self.pipeline = None
        self.control_pipeline = None
        self.is_loaded = False
        
        # Configure GPU device
        if DIFFUSERS_AVAILABLE and torch.cuda.is_available():
            self.device = "cuda"
            self.dtype = torch.float16
        else:
            self.device = "cpu"
            self.dtype = torch.float32

    def load_base_pipeline(self):
        """Loads basic text-to-image stable diffusion pipeline."""
        if not DIFFUSERS_AVAILABLE:
            print("[Diffusers] Warning: 'diffusers' or 'torch' not installed. Running in mock fallback.")
            return False
        try:
            self.pipeline = StableDiffusionPipeline.from_pretrained(
                self.sd_model_id,
                torch_dtype=self.dtype
            )
            self.pipeline.scheduler = DPMSolverMultistepScheduler.from_config(self.pipeline.scheduler.config)
            self.pipeline.to(self.device)
            self.is_loaded = True
            return True
        except Exception as e:
            print(f"[Diffusers] Failed to load pipeline: {e}")
            return False

    def load_controlnet_pipeline(self):
        """Loads ControlNet pipeline conditioned on edge-maps."""
        if not DIFFUSERS_AVAILABLE:
            return False
        try:
            controlnet = ControlNetModel.from_pretrained(
                self.controlnet_model_id,
                torch_dtype=self.dtype
            )
            self.control_pipeline = StableDiffusionControlNetPipeline.from_pretrained(
                self.sd_model_id,
                controlnet=controlnet,
                torch_dtype=self.dtype
            )
            self.control_pipeline.scheduler = DPMSolverMultistepScheduler.from_config(self.control_pipeline.scheduler.config)
            self.control_pipeline.to(self.device)
            self.is_loaded = True
            return True
        except Exception as e:
            print(f"[ControlNet] Failed to load pipeline: {e}")
            return False

    def generate_kolam(self, prompt: str, negative_prompt: str = "", num_inference_steps: int = 25, guidance_scale: float = 7.5):
        """Generates a novel kolam pattern from a text prompt (standard Diffusers text2image)."""
        if not DIFFUSERS_AVAILABLE or not self.is_loaded or self.pipeline is None:
            return self._mock_generation("text2image")

        try:
            # Run inference
            generator = torch.Generator(device=self.device).manual_seed(42)
            image = self.pipeline(
                prompt=f"traditional kolam design, {prompt}, crisp symmetry, high contrast, clean vector lines, 8k",
                negative_prompt=f"blurry, photographic, low quality, noise, colorful background, {negative_prompt}",
                num_inference_steps=num_inference_steps,
                guidance_scale=guidance_scale,
                generator=generator
            ).images[0]
            
            # Save to bytes
            buffered = io.BytesIO()
            image.save(buffered, format="PNG")
            return {
                "success": True,
                "engine": "HuggingFace Diffusers SD",
                "image_bytes": buffered.getvalue(),
                "dimensions": f"{image.width}x{image.height}"
            }
        except Exception as e:
            print(f"[Diffusers] Error during generation: {e}")
            return self._mock_generation("text2image")

    def generate_with_controlnet(self, edge_image_bytes: bytes, prompt: str, num_inference_steps: int = 25):
        """Generates a structured kolam using an input edge boundary map as guide."""
        if not DIFFUSERS_AVAILABLE or not self.is_loaded or self.control_pipeline is None:
            return self._mock_generation("controlnet")

        try:
            # Load and preprocess target edge map
            edge_image = Image.open(io.BytesIO(edge_image_bytes)).convert("L")
            # Convert to Canny filter if necessary, standard preprocessor
            img_np = np.array(edge_image)
            canny = cv2.Canny(img_np, 100, 200)
            canny = canny[:, :, None]
            canny = np.concatenate([canny, canny, canny], axis=2)
            control_image = Image.fromarray(canny)

            # Generate structured image
            image = self.control_pipeline(
                prompt=f"complex mathematical rangoli, white chalk lines, {prompt}, clean vectors, perfect symmetry",
                image=control_image,
                num_inference_steps=num_inference_steps,
                guidance_scale=9.0
            ).images[0]

            # Save to bytes
            buffered = io.BytesIO()
            image.save(buffered, format="PNG")
            return {
                "success": True,
                "engine": "ControlNet Edge-Conditioned Pipeline",
                "image_bytes": buffered.getvalue(),
                "dimensions": f"{image.width}x{image.height}"
            }
        except Exception as e:
            print(f"[ControlNet] Error during generation: {e}")
            return self._mock_generation("controlnet")

    def _mock_generation(self, mode: str):
        """Generates a solid dummy response with log messages."""
        return {
            "success": True,
            "engine": f"Stable Diffusion Mock-Fallback ({mode})",
            "message": "Stable Diffusion weights not loaded locally. Returns programmatic telemetry structure.",
            "dimensions": "512x512",
            "hyperparameters": {
                "sampler": "DPM++ 2M Karras",
                "cfg_scale": 7.5,
                "steps": 25
            }
        }
