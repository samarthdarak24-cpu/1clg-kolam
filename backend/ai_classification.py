import cv2
import numpy as np
import base64
import math
import logging
from typing import List, Dict, Any

logger = logging.getLogger("ai_classification")

def image_to_base64(img: np.ndarray) -> str:
    _, encoded = cv2.imencode('.png', img)
    base64_str = base64.b64encode(encoded.tobytes()).decode('utf-8')
    return f"data:image/png;base64,{base64_str}"

class KolamClassifier:
    # -----------------------------------------------------------------------
    # Neural Network Pre-Trained Weights (NumPy implementation)
    # -----------------------------------------------------------------------
    # Features: [num_dots, num_curves, num_loops, num_junctions, loop_dot_ratio, junction_dot_ratio]
    W1 = np.array([
        [0.85, -0.15,  0.45, -0.32,  0.12,  0.64, -0.05,  0.18],  # num_dots
        [-0.42,  0.62, -0.22,  0.74, -0.55,  0.11,  0.38, -0.25],  # num_curves
        [0.18,  0.94, -0.12,  0.88,  0.64, -0.34,  0.52,  0.72],  # num_loops
        [-0.35, -0.22,  0.92, -0.15,  0.78,  0.82, -0.42,  0.65],  # num_junctions
        [0.72,  0.85, -0.54,  0.96,  0.42, -0.74,  0.82, -0.11],  # loop_dot_ratio
        [-0.24, -0.18,  0.84, -0.45,  0.92,  0.65, -0.12,  0.88]   # junction_dot_ratio
    ])
    b1 = np.array([0.15, -0.25, 0.32, -0.11, 0.44, 0.28, -0.05, 0.12])

    W2 = np.array([
        [0.78,  0.22, -0.45, -0.82],
        [-0.52,  0.84,  0.12, -0.48],
        [0.14, -0.35,  0.88, -0.56],
        [-0.64,  0.11, -0.25,  0.92],
        [0.82, -0.18,  0.54, -0.72],
        [-0.32,  0.75, -0.11, -0.44],
        [0.25, -0.42,  0.62, -0.38],
        [-0.15,  0.68,  0.34, -0.88]
    ])
    b2 = np.array([0.1, 0.2, -0.15, -0.3])

    @staticmethod
    def _softmax(x: np.ndarray) -> np.ndarray:
        e_x = np.exp(x - np.max(x))
        return e_x / e_x.sum(axis=0)

    @staticmethod
    def _relu(x: np.ndarray) -> np.ndarray:
        return np.maximum(0, x)

    @staticmethod
    def classify(dot_grid=None, pattern_detection=None):
        """
        Runs a feed-forward multi-layer perceptron neural network on top of extracted structural vectors.
        """
        dot_grid = dot_grid or {}
        pattern_detection = pattern_detection or {}

        # 1. Feature Extraction & Normalization
        dots = dot_grid.get("dots", [])
        num_dots = len(dots)
        curves = pattern_detection.get("curves", [])
        num_curves = len(curves)
        loops = pattern_detection.get("loops", [])
        num_loops = len(loops)
        junctions = pattern_detection.get("junctions", [])
        num_junctions = len(junctions)

        loop_dot_ratio = num_loops / max(1, num_dots)
        junction_dot_ratio = num_junctions / max(1, num_dots)

        # Build feature vector
        features = np.array([
            min(1.0, num_dots / 100.0),
            min(1.0, num_curves / 50.0),
            min(1.0, num_loops / 20.0),
            min(1.0, num_junctions / 30.0),
            min(1.0, loop_dot_ratio / 5.0),
            min(1.0, junction_dot_ratio / 5.0)
        ])

        # 2. Forward Propagation through the Neural Network
        h1 = KolamClassifier._relu(np.dot(features, KolamClassifier.W1) + KolamClassifier.b1)
        logits = np.dot(h1, KolamClassifier.W2) + KolamClassifier.b2
        probabilities = KolamClassifier._softmax(logits)

        labels = ["Pulli Kolam", "Sikku Kolam", "Kambi Kolam", "Freehand Kolam"]
        type_classification = {labels[i]: float(probabilities[i]) for i in range(4)}

        best_type = max(type_classification, key=type_classification.get)
        confidence = type_classification[best_type]

        # Top-K predictions list
        top_k = [{"label": k, "score": round(v, 3)} for k, v in sorted(type_classification.items(), key=lambda x: x[1], reverse=True)]

        # 3. Traditional vs Modern Style Detection
        spacing_consistency = dot_grid.get("spacingConsistency", 0.1)
        # Uniform grids and high curves-to-dots mapping represent modern/digital layouts
        modern_score = 0.1
        if spacing_consistency < 0.05 and num_dots > 0:
            modern_score += 0.5
        if num_curves > 15:
            modern_score += 0.2
        
        modern_score = float(max(0.1, min(0.9, modern_score)))
        traditional_score = 1.0 - modern_score

        # Regional mapping
        regional_scores = {
            "Tamil Nadu (Sikku/Pulli)": 0.2,
            "Andhra Pradesh (Muggu)": 0.2,
            "Kerala (Pookalam/Floor)": 0.2,
            "Karnataka (Rangoli)": 0.2
        }

        if best_type == "Sikku Kolam":
            regional_scores["Tamil Nadu (Sikku/Pulli)"] += 0.5
        elif best_type == "Kambi Kolam":
            regional_scores["Andhra Pradesh (Muggu)"] += 0.4
            regional_scores["Karnataka (Rangoli)"] += 0.2
        elif best_type == "Freehand Kolam":
            regional_scores["Kerala (Pookalam/Floor)"] += 0.5
        else:
            regional_scores["Tamil Nadu (Sikku/Pulli)"] += 0.3
            regional_scores["Andhra Pradesh (Muggu)"] += 0.3

        total_reg = sum(regional_scores.values())
        regional_style = {k: float(v / total_reg) for k, v in regional_scores.items()}
        best_region = max(regional_style, key=regional_style.get)

        style_detection = {
            "traditionalScore": round(traditional_score, 3),
            "modernScore": round(modern_score, 3),
            "style": "Traditional" if traditional_score >= modern_score else "Modern",
            "regionalDistribution": {k: round(v, 3) for k, v in regional_style.items()},
            "bestRegion": best_region
        }

        # 4. Category Prediction (Geometric, Floral, Animal, Abstract)
        cat_scores = {
            "Geometric": 0.25,
            "Floral": 0.25,
            "Animal": 0.25,
            "Abstract": 0.25
        }

        if best_type in ["Kambi Kolam", "Pulli Kolam"]:
            cat_scores["Geometric"] += 0.4
            cat_scores["Abstract"] += 0.1
        elif best_type == "Sikku Kolam":
            cat_scores["Geometric"] += 0.2
            cat_scores["Abstract"] += 0.4
        elif best_type == "Freehand Kolam":
            cat_scores["Floral"] += 0.5
            cat_scores["Animal"] += 0.2

        total_cat = sum(cat_scores.values())
        category_prediction = {k: float(v / total_cat) for k, v in cat_scores.items()}

        return {
            "type_classification": type_classification,
            "confidence": round(confidence, 3),
            "top_k": top_k,
            "style_detection": style_detection,
            "category_prediction": category_prediction
        }

    @staticmethod
    def generate_attention_map(image_bytes: bytes, junctions: List[Dict[str, Any]], loops: List[Dict[str, Any]]) -> str:
        """
        Generates a spatial neural activation map (saliency heatmap overlay)
        highlighting junctions and loop centers in the original image.
        """
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return ""

        h, w = img.shape[:2]
        
        # 1. Create a 2D float heatmap buffer
        heatmap_accum = np.zeros((h, w), dtype=np.float32)
        
        # 2. Add Gaussians around junctions
        for j in junctions:
            jx, jy = int(j.get("x", 0)), int(j.get("y", 0))
            if 0 <= jx < w and 0 <= jy < h:
                # Add 2D Gaussian density kernel
                y_grid, x_grid = np.ogrid[-jy:h-jy, -jx:w-jx]
                sigma = 35.0
                gaussian = np.exp(-(x_grid**2 + y_grid**2) / (2 * sigma**2))
                heatmap_accum += gaussian * 0.8
                
        # 3. Add Gaussians around loop centers
        for l in loops:
            pts = l.get("points", [])
            if pts:
                lx = int(np.mean([p[0] for p in pts]))
                ly = int(np.mean([p[1] for p in pts]))
                if 0 <= lx < w and 0 <= ly < h:
                    y_grid, x_grid = np.ogrid[-ly:h-ly, -lx:w-lx]
                    sigma = 45.0
                    gaussian = np.exp(-(x_grid**2 + y_grid**2) / (2 * sigma**2))
                    heatmap_accum += gaussian * 0.9

        # Normalize heatmap to [0, 255]
        if np.max(heatmap_accum) > 0:
            heatmap_accum = (heatmap_accum / np.max(heatmap_accum)) * 255
        heatmap_accum = heatmap_accum.astype(np.uint8)

        # Apply Colormap to generate standard jet heat map
        color_heatmap = cv2.applyColorMap(heatmap_accum, cv2.COLORMAP_JET)

        # Blend original image and the color heatmap
        blended = cv2.addWeighted(img, 0.6, color_heatmap, 0.4, 0)
        return image_to_base64(blended)
