import math
import numpy as np
from typing import List, Dict, Any, Tuple

class SymmetryAnalyzer:
    @staticmethod
    def _get_center_of_mass(nodes: List[Dict[str, Any]]) -> Tuple[float, float]:
        if not nodes:
            return 0.0, 0.0
        cx = sum(n["x"] for n in nodes) / len(nodes)
        cy = sum(n["y"] for n in nodes) / len(nodes)
        return cx, cy

    @staticmethod
    def _normalize_nodes(nodes: List[Dict[str, Any]], cx: float, cy: float) -> List[Tuple[float, float]]:
        """Translates nodes to origin and normalizes distances to make thresholding scale-invariant."""
        if not nodes:
            return []
        translated = []
        max_dist = 1.0
        for n in nodes:
            dx = n["x"] - cx
            dy = n["y"] - cy
            dist = math.hypot(dx, dy)
            if dist > max_dist:
                max_dist = dist
            translated.append((dx, dy))
        # Scale to max radius = 100.0
        return [(dx / max_dist * 100.0, dy / max_dist * 100.0) for dx, dy in translated]

    @staticmethod
    def detect_reflection_axes(nodes: List[Dict[str, Any]], tolerance: float = 6.0) -> List[Dict[str, Any]]:
        """
        Continuous Symmetry Axis Detection.
        Scans all angles from 0 to 180 degrees in 5-degree increments.
        Translates and scales nodes to make checks robust against image size differences.
        """
        if not nodes:
            return []

        cx, cy = SymmetryAnalyzer._get_center_of_mass(nodes)
        norm_nodes = SymmetryAnalyzer._normalize_nodes(nodes, cx, cy)
        
        detected_axes = []
        # Scan from 0 to 175 degrees in steps of 5
        for angle in range(0, 180, 5):
            angle_rad = math.radians(angle)
            matches = 0
            
            for nx0, ny0 in norm_nodes:
                # Reflect point across line: y = x * tan(angle_rad)
                # Reflection matrix mapping:
                # x_ref = x * cos(2*theta) + y * sin(2*theta)
                # y_ref = x * sin(2*theta) - y * cos(2*theta)
                rx = nx0 * math.cos(2 * angle_rad) + ny0 * math.sin(2 * angle_rad)
                ry = nx0 * math.sin(2 * angle_rad) - ny0 * math.cos(2 * angle_rad)
                
                # Check closest normalized node
                for tx, ty in norm_nodes:
                    if math.hypot(tx - rx, ty - ry) <= tolerance:
                        matches += 1
                        break
            
            score = (matches / len(nodes)) * 100
            if score >= 65.0:  # Symmetry threshold
                # Determine names for standard axes
                if 0 <= angle < 15 or 165 <= angle <= 180:
                    name = "Horizontal"
                elif 75 <= angle < 105:
                    name = "Vertical"
                elif 30 <= angle < 60:
                    name = "Diagonal (Positive)"
                elif 120 <= angle < 150:
                    name = "Diagonal (Negative)"
                else:
                    name = f"Angle {angle}°"

                L = 180.0  # Vector length for UI projection lines
                p1 = {"x": round(cx + L * math.cos(angle_rad), 1), "y": round(cy + L * math.sin(angle_rad), 1)}
                p2 = {"x": round(cx - L * math.cos(angle_rad), 1), "y": round(cy - L * math.sin(angle_rad), 1)}
                
                detected_axes.append({
                    "name": name,
                    "angle": angle,
                    "score": round(score, 1),
                    "p1": p1,
                    "p2": p2
                })

        # Merge close overlapping axes
        unique_axes = []
        for ax in sorted(detected_axes, key=lambda x: x["score"], reverse=True):
            overlapping = False
            for u_ax in unique_axes:
                diff = abs(ax["angle"] - u_ax["angle"])
                if diff > 180:
                    diff = 360 - diff
                if diff <= 10:  # Within 10 degrees, merge
                    overlapping = True
                    break
            if not overlapping:
                unique_axes.append(ax)

        return unique_axes

    @staticmethod
    def detect_rotational_symmetry(nodes: List[Dict[str, Any]], tolerance: float = 6.0) -> Dict[str, Any]:
        """
        Detects N-fold rotational symmetry mapping (360/N degrees rotation invariance).
        """
        if not nodes:
            return {"hasRotational": False, "order": 1, "angle": 360, "score": 0.0, "center": {"x": 0.0, "y": 0.0}}

        cx, cy = SymmetryAnalyzer._get_center_of_mass(nodes)
        norm_nodes = SymmetryAnalyzer._normalize_nodes(nodes, cx, cy)
        
        best_order = 1
        best_score = 0.0
        
        # Test orders N from 2 to 12
        for N in range(2, 13):
            angle_rad = 2 * math.pi / N
            matches = 0
            
            for nx0, ny0 in norm_nodes:
                # Rotate point clockwise
                rx = nx0 * math.cos(angle_rad) - ny0 * math.sin(angle_rad)
                ry = nx0 * math.sin(angle_rad) + ny0 * math.cos(angle_rad)
                
                for tx, ty in norm_nodes:
                    if math.hypot(tx - rx, ty - ry) <= tolerance:
                        matches += 1
                        break
                        
            score = (matches / len(nodes)) * 100
            if score > 75.0 and score >= best_score:
                best_order = N
                best_score = score
                
        return {
            "hasRotational": best_order > 1,
            "order": best_order,
            "angle": round(360.0 / best_order, 1) if best_order > 1 else 360.0,
            "score": round(best_score if best_order > 1 else 0.0, 1),
            "center": {"x": round(cx, 1), "y": round(cy, 1)}
        }

    @staticmethod
    def detect_radial_sectors(nodes: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Checks angular sectors distribution of coordinates.
        """
        if not nodes:
            return {"sectorsCount": 0, "lines": [], "score": 0.0}

        cx, cy = SymmetryAnalyzer._get_center_of_mass(nodes)
        
        angles = []
        for n in nodes:
            dx, dy = n["x"] - cx, n["y"] - cy
            if math.hypot(dx, dy) < 2.0:
                continue
            ang = math.degrees(math.atan2(dy, dx))
            if ang < 0:
                ang += 360.0
            angles.append(ang)
            
        if not angles:
            return {"sectorsCount": 0, "lines": [], "score": 0.0}

        # Histogram angular distribution in 36 buckets (10° resolution)
        bins = np.histogram(angles, bins=36, range=(0, 360))[0]
        peaks = [i for i, v in enumerate(bins) if v > np.mean(bins) + 0.3 * np.std(bins)]
        
        sectors_count = len(peaks)
        lines = []
        
        if 1 < sectors_count <= 16:
            angle_step = 360.0 / sectors_count
            for i in range(sectors_count):
                ang_rad = math.radians(i * angle_step)
                lines.append({
                    "x2": round(cx + 150 * math.cos(ang_rad), 1),
                    "y2": round(cy + 150 * math.sin(ang_rad), 1)
                })
                
        score = min(100.0, sectors_count * 12.0 + 20.0) if sectors_count >= 2 else 0.0

        return {
            "sectorsCount": sectors_count,
            "lines": lines,
            "center": {"x": round(cx, 1), "y": round(cy, 1)},
            "score": round(score, 1)
        }

    @staticmethod
    def compute_symmetry_scores(reflection_data: List[Dict[str, Any]], 
                                 rotational_data: Dict[str, Any], 
                                 radial_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Aggregates individual reflection axes, rotational order, and radial sectors.
        """
        refl_score = max([ax["score"] for ax in reflection_data]) if reflection_data else 0.0
        rot_score = rotational_data["score"]
        rad_score = radial_data["score"]
        
        overall = (refl_score + rot_score + rad_score) / 3.0
        
        radar_data = [
            {"subject": "Reflection", "A": round(refl_score, 1), "fullMark": 100},
            {"subject": "Rotational", "A": round(rot_score, 1), "fullMark": 100},
            {"subject": "Radial", "A": round(rad_score, 1), "fullMark": 100},
            {"subject": "Translational", "A": round(min(100.0, (refl_score + rot_score) * 0.65), 1), "fullMark": 100},
            {"subject": "Alignment", "A": round(min(100.0, overall + 8.0), 1), "fullMark": 100}
        ]
        
        return {
            "overallScore": round(overall, 1),
            "radar": radar_data
        }
