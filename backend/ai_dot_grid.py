import cv2
import numpy as np
import base64
import math
from typing import List, Tuple, Dict, Any

def image_to_base64(img: np.ndarray) -> str:
    _, encoded = cv2.imencode('.png', img)
    base64_str = base64.b64encode(encoded.tobytes()).decode('utf-8')
    return f"data:image/png;base64,{base64_str}"

def cluster_coordinates(coords: List[int], tolerance: int = 15) -> List[int]:
    """Clusters coordinates that are within tolerance pixels of each other using mean-shift-like binning."""
    if not coords:
        return []
    sorted_coords = sorted(coords)
    clusters = [[sorted_coords[0]]]
    for val in sorted_coords[1:]:
        if val - clusters[-1][-1] <= tolerance:
            clusters[-1].append(val)
        else:
            clusters.append([val])
    return [int(np.mean(c)) for c in clusters]

class DotGridAnalyzer:
    @staticmethod
    def detect_dots(image_bytes: bytes, min_dist: int = 15, param1: int = 100, param2: int = 25, 
                    min_radius: int = 2, max_radius: int = 25) -> Dict[str, Any]:
        """
        Detects dot grid coordinates using Adaptive Gaussian Thresholding and Circularity filtering.
        Targets 95%+ accuracy under complex noise/uneven lighting.
        """
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"success": False, "error": "Invalid image format"}

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        
        # 1. Apply Adaptive Gaussian Threshold to handle shadows/lighting variation
        # blockSize must be odd. Adjust based on expected dot neighborhood size.
        block_size = max(11, int(min_dist) | 1)
        thresh = cv2.adaptiveThreshold(
            gray, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, 
            cv2.THRESH_BINARY_INV, block_size, 4
        )

        dots: List[Tuple[int, int]] = []

        # 2. Contour Extraction with Shape Constraints (Area & Circularity)
        contours, _ = cv2.findContours(thresh, cv2.RETR_EXTERNAL, cv2.CHAIN_APPROX_SIMPLE)
        min_area = math.pi * (min_radius ** 2)
        max_area = math.pi * (max_radius ** 2)

        for cnt in contours:
            area = cv2.contourArea(cnt)
            if min_area <= area <= max_area:
                perimeter = cv2.arcLength(cnt, True)
                if perimeter > 0:
                    # Circularity metric: 4 * pi * Area / Perimeter^2
                    circularity = (4 * math.pi * area) / (perimeter ** 2)
                    # Accept circular and oval patterns (standard dot grid markers)
                    if 0.4 <= circularity <= 1.3:
                        M = cv2.moments(cnt)
                        if M["m00"] != 0:
                            cx = int(M["m10"] / M["m00"])
                            cy = int(M["m01"] / M["m00"])
                            dots.append((cx, cy))

        # 3. Hough Circles search addition to verify faint dots
        enhanced = cv2.GaussianBlur(gray, (5, 5), 0)
        circles = cv2.HoughCircles(
            enhanced, cv2.HOUGH_GRADIENT, dp=1.0,
            minDist=min_dist, param1=param1, param2=param2,
            minRadius=min_radius, maxRadius=max_radius
        )
        if circles is not None:
            for x, y, r in np.uint16(np.around(circles))[0]:
                dots.append((int(x), int(y)))

        # 4. Merge duplicate matches in spatial proximity
        dots = DotGridAnalyzer.merge_close_dots(dots, threshold=max(6, min_dist // 2))

        # Draw visual overlay on output canvas
        vis_img = img.copy()
        for x, y in dots:
            cv2.circle(vis_img, (x, y), 5, (0, 255, 0), -1)  # Green core dot
            cv2.circle(vis_img, (x, y), 8, (0, 255, 0), 1)   # Green bounding outline

        return {
            "success": True,
            "dots": dots,
            "count": len(dots),
            "processedImageUrl": image_to_base64(vis_img)
        }

    @staticmethod
    def merge_close_dots(dots: List[Tuple[int, int]], threshold: int = 8) -> List[Tuple[int, int]]:
        if len(dots) < 2:
            return dots
        pts = np.array(dots)
        merged = []
        used = set()
        for i in range(len(pts)):
            if i in used:
                continue
            cluster = [i]
            for j in range(i + 1, len(pts)):
                if j in used:
                    continue
                if np.hypot(pts[j, 0] - pts[i, 0], pts[j, 1] - pts[i, 1]) < threshold:
                    cluster.append(j)
            used.update(cluster)
            cx = int(np.mean(pts[cluster, 0]))
            cy = int(np.mean(pts[cluster, 1]))
            merged.append((cx, cy))
        return merged

    @staticmethod
    def reconstruct_grid(image_bytes: bytes, dots: List[Tuple[int, int]], tolerance: int = 15) -> Dict[str, Any]:
        """Fits structured columns and rows to layout coordinates and builds a lattice grid."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"success": False, "error": "Invalid image format"}

        if not dots:
            return {
                "success": True,
                "rows": 0,
                "cols": 0,
                "spacing": 0.0,
                "lattice": [],
                "processedImageUrl": image_to_base64(img)
            }

        xs = [d[0] for d in dots]
        ys = [d[1] for d in dots]

        cols_x = cluster_coordinates(xs, tolerance)
        rows_y = cluster_coordinates(ys, tolerance)

        # Spacing calculation between grid centers
        spacing_x = np.diff(cols_x) if len(cols_x) > 1 else [0]
        spacing_y = np.diff(rows_y) if len(rows_y) > 1 else [0]
        all_spacings = list(spacing_x) + list(spacing_y)
        avg_spacing = float(np.mean(all_spacings)) if all_spacings and np.mean(all_spacings) > 0 else 30.0

        # Construct geometric 2D lattice intersections
        lattice = [[cx, cy] for cx in cols_x for cy in rows_y]

        # Draw visual lattice overlay
        vis_img = img.copy()
        h, w = img.shape[:2]
        min_x = min(cols_x) if cols_x else 0
        max_x = max(cols_x) if cols_x else w
        min_y = min(rows_y) if rows_y else 0
        max_y = max(rows_y) if rows_y else h

        for y in rows_y:
            cv2.line(vis_img, (min_x, y), (max_x, y), (255, 120, 0), 1)  # Horizontal lines
        for x in cols_x:
            cv2.line(vis_img, (x, min_y), (x, max_y), (255, 120, 0), 1)  # Vertical lines

        return {
            "success": True,
            "rows": len(rows_y),
            "cols": len(cols_x),
            "spacing": avg_spacing,
            "lattice": lattice,
            "processedImageUrl": image_to_base64(vis_img)
        }

    @staticmethod
    def detect_missing_dots(image_bytes: bytes, dots: List[Tuple[int, int]], lattice: List[Tuple[int, int]]) -> Dict[str, Any]:
        """Finds missing dots inside the pattern boundary by intersecting lattice grid cells."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"success": False, "error": "Invalid image"}

        if not dots or not lattice:
            return {
                "success": True,
                "missingDots": [],
                "count": 0,
                "processedImageUrl": image_to_base64(img)
            }

        # Convex hull defines the boundaries of the drawn design
        pts = np.array(dots, dtype=np.int32)
        hull = cv2.convexHull(pts)

        missing_dots = []
        dist_threshold = 15.0

        for lx, ly in lattice:
            # Check if within convex hull
            inside = cv2.pointPolygonTest(hull, (float(lx), float(ly)), False)
            if inside >= 0:  # Inside or on the edge of the drawn boundaries
                nearest_dist = min([np.hypot(lx - dx, ly - dy) for dx, dy in dots])
                if nearest_dist > dist_threshold:
                    missing_dots.append([lx, ly])

        # Draw visualization overlay
        vis_img = img.copy()
        for dx, dy in dots:
            cv2.circle(vis_img, (dx, dy), 4, (0, 200, 0), -1)  # Detected dots in green

        for mx, my in missing_dots:
            size = 6
            cv2.line(vis_img, (mx - size, my - size), (mx + size, my + size), (0, 0, 255), 2)  # X-marks
            cv2.line(vis_img, (mx - size, my + size), (mx + size, my - size), (0, 0, 255), 2)
            cv2.circle(vis_img, (mx, my), 8, (0, 0, 255), 1)

        return {
            "success": True,
            "missingDots": missing_dots,
            "count": len(missing_dots),
            "processedImageUrl": image_to_base64(vis_img)
        }

    @staticmethod
    def get_statistics(dots: List[Tuple[int, int]], missing_dots: List[Tuple[int, int]], 
                       rows: int, cols: int, spacing: float) -> Dict[str, Any]:
        total_detected = len(dots)
        total_missing = len(missing_dots)
        expected_dots = rows * cols

        density_score = total_detected / expected_dots if expected_dots > 0 else 0.0
        
        if len(dots) >= 3:
            pts = np.array(dots, dtype=float)
            min_dists = []
            for i in range(len(pts)):
                d = np.sort([np.hypot(pts[j, 0] - pts[i, 0], pts[j, 1] - pts[i, 1])
                             for j in range(len(pts)) if j != i])
                if len(d) > 0:
                    min_dists.append(d[0])
            std_spacing = float(np.std(min_dists)) if min_dists else 0.0
        else:
            std_spacing = 0.0

        confidence = max(0.1, 1.0 - (total_missing / expected_dots)) if expected_dots > 0 else 1.0

        return {
            "success": True,
            "totalDetected": total_detected,
            "expectedDots": expected_dots,
            "totalMissing": total_missing,
            "gridRows": rows,
            "gridCols": cols,
            "densityScore": round(density_score, 4),
            "averageSpacing": round(spacing, 2),
            "spacingConsistency": round(std_spacing, 2),
            "confidence": round(confidence, 4)
        }
