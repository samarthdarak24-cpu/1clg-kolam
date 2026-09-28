"""
Kolam AI Studio — GroundingDINO Adapter
========================================
Integrates GroundingDINO for open-vocabulary zero-shot bounding-box detection,
facilitating instant text-guided dataset annotation.
"""

import os
import io
import numpy as np
from PIL import Image
from model_manager import model_manager

try:
    import torch
    # GroundingDINO is typically imported from custom compilation repos
    # We provide standard wrappers that look for the packages
    from groundingdino.util.inference import load_model as load_gd_model, predict as predict_gd
    import groundingdino.datasets.transforms as T
    GROUNDINGDINO_AVAILABLE = True
except ImportError:
    GROUNDINGDINO_AVAILABLE = False


class GroundingDINOAdapter:
    def __init__(self, config_path: str = "GroundingDINO_SwinT_OGC.py", checkpoint_path: str = "groundingdino_swint_ogc.pth"):
        self.config_path = config_path
        self.checkpoint_path = checkpoint_path
        self.model = None
        self.is_loaded = False

    def load_model(self) -> bool:
        """Loads GroundingDINO weights using the central ModelManager."""
        if not GROUNDINGDINO_AVAILABLE or not os.path.exists(self.checkpoint_path):
            print("[GroundingDINO] Warning: GroundingDINO installation or weights missing. Running in mock-fallback mode.")
            return False

        def _loader():
            device = model_manager.get_device()
            print(f"[GroundingDINO] Loading model checkpoint from {self.checkpoint_path} on {device}...")
            # Load grounding dino model weights
            model = load_gd_model(
                model_config_path=self.config_path,
                model_checkpoint_path=self.checkpoint_path,
                device=device
            )
            return model

        self.model = model_manager.load_model("grounding_dino", _loader)
        self.is_loaded = (self.model is not None)
        return self.is_loaded

    def detect_phrases(self, image_bytes: bytes, text_prompt: str, box_threshold: float = 0.35, text_threshold: float = 0.25) -> dict:
        """
        Runs GroundingDINO inference matching textual queries (e.g. 'pulli dot', 'center loop')
        against image features, returning bounding box lists.
        """
        if not self.is_loaded or not GROUNDINGDINO_AVAILABLE or self.model is None:
            return self._mock_detect(text_prompt)

        try:
            device = model_manager.get_device()
            
            # Load and transform image
            image_pil = Image.open(io.BytesIO(image_bytes)).convert("RGB")
            
            # GroundingDINO image transforms
            transform = T.Compose([
                T.RandomResize([800], max_size=1333),
                T.ToTensor(),
                T.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225])
            ])
            image_tensor, _ = transform(image_pil, None)
            
            # Run predict
            boxes, logits, phrases = predict_gd(
                model=self.model,
                image=image_tensor.to(device),
                caption=text_prompt,
                box_threshold=box_threshold,
                text_threshold=text_threshold,
                device=device
            )
            
            # Format detections
            detections = []
            w, h = image_pil.size
            for box, logit, phrase in zip(boxes, logits, phrases):
                # Box coordinates are in normalized center-xywh format
                cx, cy, bw, bh = box.tolist()
                x1 = (cx - bw/2.0) * w
                y1 = (cy - bh/2.0) * h
                x2 = (cx + bw/2.0) * w
                y2 = (cy + bh/2.0) * h
                
                detections.append({
                    "bbox": [round(x1, 1), round(y1, 1), round(x2, 1), round(y2, 1)],
                    "confidence": round(float(logit), 4),
                    "phrase": phrase,
                    "label": phrase
                })

            return {
                "success": True,
                "engine": "GroundingDINO Open-Vocabulary Detector",
                "detections": detections,
                "detections_count": len(detections),
                "text_prompt": text_prompt
            }

        except Exception as e:
            print(f"[GroundingDINO] Inference failed: {e}")
            return self._mock_detect(text_prompt)

    def _mock_detect(self, text_prompt: str) -> dict:
        """Returns programmatic bounding box coordinates to mock DINO detections."""
        print(f"[GroundingDINO] Simulating zero-shot query annotations for phrase: '{text_prompt}'")
        
        # Simulating bounding boxes of components in a traditional 5x5 kolam
        detections = []
        
        if "dot" in text_prompt.lower() or "pulli" in text_prompt.lower():
            # Mock center and coordinate regions
            coords = [(120, 120), (200, 120), (280, 120), (120, 200), (200, 200), (280, 200)]
            for i, (cx, cy) in enumerate(coords):
                detections.append({
                    "bbox": [cx - 10, cy - 10, cx + 10, cy + 10],
                    "confidence": round(0.85 + 0.02 * i, 3),
                    "phrase": "pulli_dot",
                    "label": "pulli_dot"
                })
        elif "loop" in text_prompt.lower() or "contour" in text_prompt.lower():
            detections.append({
                "bbox": [95, 95, 305, 305],
                "confidence": 0.784,
                "phrase": "central_loop",
                "label": "central_loop"
            })
        else:
            detections.append({
                "bbox": [50, 50, 350, 350],
                "confidence": 0.612,
                "phrase": "geometric_motif",
                "label": "geometric_motif"
            })

        return {
            "success": True,
            "engine": "GroundingDINO Mock Engine",
            "detections": detections,
            "detections_count": len(detections),
            "text_prompt": text_prompt
        }
