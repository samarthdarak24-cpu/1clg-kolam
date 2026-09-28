import math
import numpy as np
import cv2
from typing import List, Dict, Any, Tuple

class ColorPaletteAnalyzer:
    # Traditional Kolam colors with cultural significance
    TRADITIONAL_COLORS = [
        {"name": "White (Rice Flour)", "hex": "#F5F5DC", "rgb": [245, 245, 220], "material": "Rice flour / Chalk powder"},
        {"name": "Red (Kumkum)", "hex": "#DC143C", "rgb": [220, 20, 60], "material": "Kumkum / Vermillion"},
        {"name": "Yellow (Turmeric)", "hex": "#FFD700", "rgb": [255, 215, 0], "material": "Turmeric powder"},
        {"name": "Green (Rangoli)", "hex": "#228B22", "rgb": [34, 139, 34], "material": "Rangoli powder / Leaves"},
        {"name": "Blue (Indigo)", "hex": "#4B0082", "rgb": [75, 0, 130], "material": "Indigo dye"},
        {"name": "Orange (Saffron)", "hex": "#FF8C00", "rgb": [255, 140, 0], "material": "Saffron / Marigold"},
    ]

    @staticmethod
    def _rgb_to_hsl(r: int, g: int, b: int) -> Tuple[float, float, float]:
        r, g, b = r / 255.0, g / 255.0, b / 255.0
        mx, mn = max(r, g, b), min(r, g, b)
        l = (mx + mn) / 2.0
        if mx == mn:
            h = s = 0.0
        else:
            d = mx - mn
            s = d / (2.0 - mx - mn) if l > 0.5 else d / (mx + mn)
            if mx == r:
                h = (g - b) / d + (6 if g < b else 0)
            elif mx == g:
                h = (b - r) / d + 2
            else:
                h = (r - g) / d + 4
            h /= 6
        return h * 360, s * 100, l * 100

    @staticmethod
    def _color_distance(c1: List[int], c2: List[int]) -> float:
        return math.sqrt(sum((a - b) ** 2 for a, b in zip(c1, c2)))

    @staticmethod
    def extract_dominant_colors(image_bytes: bytes, num_colors: int = 5) -> Dict[str, Any]:
        """
        Extracts dominant colors from the uploaded image bytes using K-means clustering.
        """
        if not image_bytes:
            # Fallback mock colors if no image bytes are supplied
            fallback_palettes = [
                {"hex": "#F5F0E8", "rgb": [245, 240, 232], "percentage": 42.3, "name": "Cream White"},
                {"hex": "#2C1810", "rgb": [44, 24, 16], "percentage": 23.1, "name": "Dark Brown"},
                {"hex": "#C4382A", "rgb": [196, 56, 42], "percentage": 15.7, "name": "Vermillion Red"},
                {"hex": "#D4A843", "rgb": [212, 168, 67], "percentage": 11.2, "name": "Golden Yellow"},
                {"hex": "#1B5E20", "rgb": [27, 94, 32], "percentage": 7.7, "name": "Forest Green"},
            ]
            return {
                "colors": fallback_palettes[:num_colors],
                "totalPixelsSampled": 0,
                "clusterIterations": 0
            }

        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"colors": [], "totalPixelsSampled": 0, "clusterIterations": 0}

        # Resize to downscaled resolution for high performance
        small = cv2.resize(img, (100, 100))
        pixels = small.reshape(-1, 3).astype(np.float32)

        # OpenCV K-Means configuration
        criteria = (cv2.TERM_CRITERIA_EPS + cv2.TERM_CRITERIA_MAX_ITER, 15, 1.0)
        _, labels, centers = cv2.kmeans(pixels, num_colors, None, criteria, 3, cv2.KMEANS_PP_CENTERS)

        counts = np.bincount(labels.flatten())
        total = counts.sum()

        palettes = []
        for idx, center in enumerate(centers):
            # OpenCV loads colors in BGR order
            b, g, r = int(center[0]), int(center[1]), int(center[2])
            hex_color = f"#{r:02x}{g:02x}{b:02x}"
            pct = round((counts[idx] / total) * 100, 1)
            
            # Match to nearest traditional label
            closest_trad = min(ColorPaletteAnalyzer.TRADITIONAL_COLORS, key=lambda tc: ColorPaletteAnalyzer._color_distance([r,g,b], tc["rgb"]))
            name = f"Tone of {closest_trad['name'].split()[0]}"

            palettes.append({
                "hex": hex_color,
                "rgb": [r, g, b],
                "percentage": pct,
                "name": name
            })

        palettes.sort(key=lambda c: c["percentage"], reverse=True)
        
        return {
            "colors": palettes,
            "totalPixelsSampled": int(total),
            "clusterIterations": 15
        }

    @staticmethod
    def match_palette(dominant_colors: Dict[str, Any]) -> Dict[str, Any]:
        colors = dominant_colors.get("colors", [])
        
        traditional_palettes = {
            "Tamil Nadu Traditional": [
                [245, 245, 220], [220, 20, 60], [255, 215, 0]
            ],
            "Kerala Festival": [
                [245, 245, 220], [255, 140, 0], [34, 139, 34]
            ],
            "Andhra Pradesh Muggulu": [
                [245, 245, 220], [75, 0, 130], [255, 215, 0]
            ],
            "Karnataka Rangoli": [
                [220, 20, 60], [255, 140, 0], [34, 139, 34], [255, 215, 0]
            ]
        }
        
        matches = []
        for name, palette_rgbs in traditional_palettes.items():
            total_score = 0
            for trad_rgb in palette_rgbs:
                best_dist = float('inf')
                for c in colors:
                    dist = ColorPaletteAnalyzer._color_distance(c["rgb"], trad_rgb)
                    best_dist = min(best_dist, dist)
                total_score += max(0, 100.0 - best_dist)
            
            avg_score = total_score / len(palette_rgbs) if palette_rgbs else 0
            matches.append({
                "paletteName": name,
                "matchScore": round(avg_score, 1),
                "referenceColors": [{"rgb": rgb} for rgb in palette_rgbs]
            })
        
        matches.sort(key=lambda x: x["matchScore"], reverse=True)
        return {"matches": matches}

    @staticmethod
    def compute_harmony(dominant_colors: Dict[str, Any]) -> Dict[str, Any]:
        colors = dominant_colors.get("colors", [])
        if len(colors) < 2:
            return {"harmonyScore": 0, "rules": [], "wheelPositions": []}
        
        hues = []
        wheel_positions = []
        for c in colors:
            h, s, l = ColorPaletteAnalyzer._rgb_to_hsl(*c["rgb"])
            hues.append(h)
            wheel_positions.append({
                "hex": c["hex"],
                "hue": round(h, 1),
                "saturation": round(s, 1),
                "lightness": round(l, 1)
            })
        
        rules = []
        harmony_score = 50.0  # Base
        
        for i in range(len(hues)):
            for j in range(i+1, len(hues)):
                diff = abs(hues[i] - hues[j])
                if diff > 180:
                    diff = 360 - diff
                if 150 < diff < 210:
                    rules.append({"type": "Complementary", "colors": [colors[i]["hex"], colors[j]["hex"]], "angleDiff": round(diff, 1)})
                    harmony_score += 15
                elif diff < 30:
                    rules.append({"type": "Analogous", "colors": [colors[i]["hex"], colors[j]["hex"]], "angleDiff": round(diff, 1)})
                    harmony_score += 10
                elif 100 < diff < 140:
                    rules.append({"type": "Triadic", "colors": [colors[i]["hex"], colors[j]["hex"]], "angleDiff": round(diff, 1)})
                    harmony_score += 12
        
        return {
            "harmonyScore": round(min(100.0, harmony_score), 1),
            "rules": rules,
            "wheelPositions": wheel_positions
        }

    @staticmethod
    def detect_traditional_colors(dominant_colors: Dict[str, Any]) -> Dict[str, Any]:
        colors = dominant_colors.get("colors", [])
        detections = []
        
        for trad in ColorPaletteAnalyzer.TRADITIONAL_COLORS:
            best_match = None
            best_dist = float('inf')
            for c in colors:
                dist = ColorPaletteAnalyzer._color_distance(c["rgb"], trad["rgb"])
                if dist < best_dist:
                    best_dist = dist
                    best_match = c
            
            detected = best_dist < 100.0  # Match proximity threshold
            detections.append({
                "traditionalName": trad["name"],
                "traditionalHex": trad["hex"],
                "material": trad["material"],
                "detected": detected,
                "closestMatch": best_match["hex"] if best_match else None,
                "distance": round(best_dist, 1)
            })
        
        return {"traditionalColors": detections}
