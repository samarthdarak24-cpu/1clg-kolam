"""
Extended Features Module for Kolam Analysis & Generation Platform
Provides 10 new features: Gallery, Color Themes, Comparison, Complexity Score,
L-System Generator, Pattern Morphing, Batch Export, Tutorial Mode,
Statistics Dashboard, and Random Explorer.
"""

import io
import json
import math
import random
import zipfile
from typing import Dict, List, Tuple, Optional
import numpy as np


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 1 – PATTERN GALLERY
# ─────────────────────────────────────────────────────────────────────────────

GALLERY_TEMPLATES = {
    "Classic 5×5 Sikku": {
        "grid_size": (5, 5), "grid_type": "square", "pattern_type": "sikku",
        "spacing": 25, "seed": 1, "symmetry": "both", "radial_order": 0,
        "smoothing_rounds": 1, "offset_factor": 0.35, "stroke_passes": 1,
        "connect_all": False, "connect_method": "greedy",
        "stroke_color": "#e63946", "stroke_width": 2,
    },
    "Hexagonal Mandala": {
        "grid_size": (4, 6), "grid_type": "hexagonal", "pattern_type": "mandala",
        "spacing": 30, "seed": 7, "symmetry": "none", "radial_order": 6,
        "smoothing_rounds": 2, "offset_factor": 0.4, "stroke_passes": 1,
        "connect_all": False, "connect_method": "greedy",
        "stroke_color": "#f4a261", "stroke_width": 2,
    },
    "Diagonal Weave": {
        "grid_size": (6, 6), "grid_type": "square", "pattern_type": "diagonal",
        "spacing": 22, "seed": 42, "symmetry": "both", "radial_order": 0,
        "smoothing_rounds": 0, "offset_factor": 0.35, "stroke_passes": 1,
        "connect_all": False, "connect_method": "greedy",
        "stroke_color": "#2a9d8f", "stroke_width": 2,
    },
    "Pulli Grid 4×4": {
        "grid_size": (4, 4), "grid_type": "square", "pattern_type": "pulli",
        "spacing": 28, "seed": 3, "symmetry": "both", "radial_order": 0,
        "smoothing_rounds": 0, "offset_factor": 0.35, "stroke_passes": 1,
        "connect_all": False, "connect_method": "greedy",
        "stroke_color": "#264653", "stroke_width": 2,
    },
    "Spiral Connect": {
        "grid_size": (5, 5), "grid_type": "square", "pattern_type": "pulli",
        "spacing": 24, "seed": 99, "symmetry": "none", "radial_order": 0,
        "smoothing_rounds": 2, "offset_factor": 0.35, "stroke_passes": 1,
        "connect_all": True, "connect_method": "spiral",
        "stroke_color": "#7209b7", "stroke_width": 2,
    },
    "Triangular Sikku": {
        "grid_size": (5, 5), "grid_type": "triangular", "pattern_type": "sikku",
        "spacing": 28, "seed": 11, "symmetry": "vertical", "radial_order": 0,
        "smoothing_rounds": 1, "offset_factor": 0.3, "stroke_passes": 1,
        "connect_all": False, "connect_method": "greedy",
        "stroke_color": "#d62828", "stroke_width": 2,
    },
    "Radial 8-fold": {
        "grid_size": (3, 8), "grid_type": "hexagonal", "pattern_type": "mandala",
        "spacing": 26, "seed": 55, "symmetry": "none", "radial_order": 8,
        "smoothing_rounds": 2, "offset_factor": 0.45, "stroke_passes": 1,
        "connect_all": False, "connect_method": "greedy",
        "stroke_color": "#fb8500", "stroke_width": 2,
    },
    "Greedy Path 6×6": {
        "grid_size": (6, 6), "grid_type": "square", "pattern_type": "pulli",
        "spacing": 20, "seed": 77, "symmetry": "none", "radial_order": 0,
        "smoothing_rounds": 1, "offset_factor": 0.35, "stroke_passes": 1,
        "connect_all": True, "connect_method": "greedy",
        "stroke_color": "#023e8a", "stroke_width": 2,
    },
}


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 2 – COLOR THEMES
# ─────────────────────────────────────────────────────────────────────────────

COLOR_THEMES = {
    "Classic Blue":    {"stroke": "#0a6cf1", "bg": "white",   "dot": "#333333"},
    "Rangoli Red":     {"stroke": "#e63946", "bg": "#fff8f0", "dot": "#6b2737"},
    "Turmeric Gold":   {"stroke": "#f4a261", "bg": "#1a1a2e", "dot": "#e9c46a"},
    "Forest Green":    {"stroke": "#2a9d8f", "bg": "#f0fff4", "dot": "#264653"},
    "Night Indigo":    {"stroke": "#7209b7", "bg": "#0d0d0d", "dot": "#b5179e"},
    "Sunrise Orange":  {"stroke": "#fb8500", "bg": "#023047", "dot": "#ffb703"},
    "Rose Gold":       {"stroke": "#c77dff", "bg": "#10002b", "dot": "#e0aaff"},
    "Chalk on Slate":  {"stroke": "#f8f9fa", "bg": "#343a40", "dot": "#adb5bd"},
    "Terracotta":      {"stroke": "#bc4749", "bg": "#f2e8cf", "dot": "#386641"},
    "Ocean Teal":      {"stroke": "#48cae4", "bg": "#03045e", "dot": "#90e0ef"},
}


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 4 – COMPLEXITY SCORE
# ─────────────────────────────────────────────────────────────────────────────

def compute_complexity(data: Dict) -> Dict:
    """
    Compute a multi-dimensional complexity score for a kolam pattern.
    Returns individual scores and a weighted total (0-100).
    """
    dots = data.get("dots", [])
    strokes = data.get("strokes", [])
    n_dots = len(dots)
    n_strokes = len(strokes)

    # 1. Dot density score (0-20)
    dot_score = min(20, n_dots * 0.4)

    # 2. Stroke count score (0-20)
    stroke_score = min(20, n_strokes * 0.5)

    # 3. Total path length score (0-20)
    total_len = 0.0
    for s in strokes:
        pts = s.get("points", [])
        for i in range(len(pts) - 1):
            dx = pts[i+1][0] - pts[i][0]
            dy = pts[i+1][1] - pts[i][1]
            total_len += math.hypot(dx, dy)
    path_score = min(20, total_len / 200)

    # 4. Symmetry score (0-20)
    sym_axes = data.get("symmetry_axes", 0)
    radial = data.get("generation_params", {}).get("radial_order", 0)
    sym_score = min(20, sym_axes * 4 + radial * 2)

    # 5. Curvature / smoothness score (0-20)
    curvature_sum = 0.0
    seg_count = 0
    for s in strokes:
        pts = s.get("points", [])
        for i in range(1, len(pts) - 1):
            ax, ay = pts[i][0] - pts[i-1][0], pts[i][1] - pts[i-1][1]
            bx, by = pts[i+1][0] - pts[i][0], pts[i+1][1] - pts[i][1]
            cross = abs(ax * by - ay * bx)
            denom = (math.hypot(ax, ay) * math.hypot(bx, by)) + 1e-9
            curvature_sum += cross / denom
            seg_count += 1
    curve_score = min(20, (curvature_sum / max(1, seg_count)) * 40)

    total = dot_score + stroke_score + path_score + sym_score + curve_score

    return {
        "dot_density":   round(dot_score, 1),
        "stroke_count":  round(stroke_score, 1),
        "path_length":   round(path_score, 1),
        "symmetry":      round(sym_score, 1),
        "curvature":     round(curve_score, 1),
        "total":         round(total, 1),
        "total_path_px": round(total_len, 1),
        "n_dots":        n_dots,
        "n_strokes":     n_strokes,
    }


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 5 – L-SYSTEM GENERATOR
# ─────────────────────────────────────────────────────────────────────────────

LSYSTEM_PRESETS = {
    "Koch Curve":       {"axiom": "F", "rules": {"F": "F+F-F-F+F"}, "angle": 90, "iters": 3, "step": 8},
    "Dragon Curve":     {"axiom": "FX", "rules": {"X": "X+YF+", "Y": "-FX-Y"}, "angle": 90, "iters": 8, "step": 6},
    "Sierpinski":       {"axiom": "F-G-G", "rules": {"F": "F-G+F+G-F", "G": "GG"}, "angle": 120, "iters": 4, "step": 8},
    "Plant":            {"axiom": "X", "rules": {"X": "F+[[X]-X]-F[-FX]+X", "F": "FF"}, "angle": 25, "iters": 4, "step": 6},
    "Hilbert Curve":    {"axiom": "A", "rules": {"A": "-BF+AFA+FB-", "B": "+AF-BFB-FA+"}, "angle": 90, "iters": 4, "step": 8},
    "Kolam Star":       {"axiom": "F++F++F++F++F", "rules": {"F": "F++F++F|F-F++F"}, "angle": 36, "iters": 2, "step": 10},
}


def lsystem_expand(axiom: str, rules: Dict[str, str], iterations: int) -> str:
    """Expand an L-system string for given iterations."""
    s = axiom
    for _ in range(iterations):
        s = "".join(rules.get(c, c) for c in s)
        if len(s) > 200_000:   # safety cap
            break
    return s


def lsystem_to_strokes(lstring: str, angle_deg: float, step: float,
                        start_x: float = 250, start_y: float = 250,
                        start_angle: float = 0) -> Tuple[List[Tuple[int, int]], List[Dict]]:
    """
    Interpret an L-system string as turtle graphics and return dots + strokes.
    Commands: F/G = forward+draw, f = forward no draw, +/- = turn, | = 180°,
              [ = push, ] = pop
    """
    x, y = start_x, start_y
    angle = start_angle
    stack = []
    current_path: List[Tuple[int, int]] = [(int(x), int(y))]
    strokes: List[Dict] = []
    dots: List[Tuple[int, int]] = []
    drawing = True

    for cmd in lstring:
        if cmd in ("F", "G"):
            rad = math.radians(angle)
            x += step * math.cos(rad)
            y += step * math.sin(rad)
            current_path.append((int(x), int(y)))
        elif cmd == "f":
            if len(current_path) >= 2:
                strokes.append({"points": list(current_path)})
            rad = math.radians(angle)
            x += step * math.cos(rad)
            y += step * math.sin(rad)
            current_path = [(int(x), int(y))]
        elif cmd == "+":
            angle += angle_deg
        elif cmd == "-":
            angle -= angle_deg
        elif cmd == "|":
            angle += 180
        elif cmd == "[":
            stack.append((x, y, angle, list(current_path)))
        elif cmd == "]":
            if len(current_path) >= 2:
                strokes.append({"points": list(current_path)})
            if stack:
                x, y, angle, current_path = stack.pop()

    if len(current_path) >= 2:
        strokes.append({"points": list(current_path)})

    # Collect unique endpoints as dots
    seen = set()
    for s in strokes:
        for pt in [s["points"][0], s["points"][-1]]:
            if pt not in seen:
                seen.add(pt)
                dots.append(pt)

    return dots, strokes


def generate_lsystem_kolam(preset_name: str, iterations: int = None,
                            step: float = None, angle: float = None,
                            stroke_color: str = "#0a6cf1",
                            stroke_width: int = 2) -> Dict:
    """Generate a kolam-like pattern using an L-system preset."""
    preset = LSYSTEM_PRESETS.get(preset_name, LSYSTEM_PRESETS["Koch Curve"])
    iters = iterations if iterations is not None else preset["iters"]
    s = step if step is not None else preset["step"]
    a = angle if angle is not None else preset["angle"]

    lstring = lsystem_expand(preset["axiom"], preset["rules"], iters)
    dots, strokes = lsystem_to_strokes(lstring, a, s)

    # Normalise to canvas 50-450
    all_pts = [p for st in strokes for p in st["points"]]
    if all_pts:
        xs = [p[0] for p in all_pts]
        ys = [p[1] for p in all_pts]
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        span = max(max_x - min_x, max_y - min_y, 1)
        scale = 400 / span

        def norm(pt):
            return (int((pt[0] - min_x) * scale + 50),
                    int((pt[1] - min_y) * scale + 50))

        strokes = [{"points": [norm(p) for p in st["points"]]} for st in strokes]
        dots = [norm(d) for d in dots]

    return {
        "kolam_type": f"lsystem_{preset_name.lower().replace(' ', '_')}",
        "dots_count": len(dots),
        "dot_grid": "L-System",
        "symmetry_axes": 0,
        "shapes_detected": ["arc"],
        "line_style": "continuous",
        "stroke_order": [],
        "measurements": {"avg_spacing": s},
        "dots": dots,
        "strokes": strokes,
        "render": {"stroke_color": stroke_color, "stroke_width": stroke_width},
        "lsystem_params": {
            "preset": preset_name, "iterations": iters,
            "step": s, "angle": a,
        },
    }


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 6 – PATTERN MORPHING
# ─────────────────────────────────────────────────────────────────────────────

def _resample_stroke(pts: List[Tuple[int, int]], n: int) -> List[Tuple[int, int]]:
    """Resample a polyline to exactly n points."""
    if len(pts) == 0:
        return [(0, 0)] * n
    if len(pts) == 1:
        return [pts[0]] * n
    # Compute cumulative arc length
    dists = [0.0]
    for i in range(1, len(pts)):
        dists.append(dists[-1] + math.hypot(pts[i][0]-pts[i-1][0], pts[i][1]-pts[i-1][1]))
    total = dists[-1]
    if total == 0:
        return [pts[0]] * n
    targets = [total * i / (n - 1) for i in range(n)]
    result = []
    j = 0
    for t in targets:
        while j < len(dists) - 2 and dists[j+1] < t:
            j += 1
        seg_len = dists[j+1] - dists[j]
        if seg_len == 0:
            result.append(pts[j])
        else:
            frac = (t - dists[j]) / seg_len
            x = pts[j][0] + frac * (pts[j+1][0] - pts[j][0])
            y = pts[j][1] + frac * (pts[j+1][1] - pts[j][1])
            result.append((int(x), int(y)))
    return result


def morph_patterns(data_a: Dict, data_b: Dict, t: float) -> Dict:
    """
    Linearly interpolate between two kolam patterns.
    t=0 → pattern A, t=1 → pattern B.
    """
    t = max(0.0, min(1.0, t))

    strokes_a = data_a.get("strokes", [])
    strokes_b = data_b.get("strokes", [])
    n_strokes = max(len(strokes_a), len(strokes_b))

    # Pad shorter list by repeating last stroke
    def pad(lst, n):
        if not lst:
            return [{"points": [(250, 250), (250, 250)]}] * n
        while len(lst) < n:
            lst = lst + [lst[-1]]
        return lst[:n]

    sa = pad(list(strokes_a), n_strokes)
    sb = pad(list(strokes_b), n_strokes)

    morphed_strokes = []
    for stroke_a, stroke_b in zip(sa, sb):
        pts_a = stroke_a.get("points", [])
        pts_b = stroke_b.get("points", [])
        n_pts = max(len(pts_a), len(pts_b), 2)
        pts_a = _resample_stroke(pts_a, n_pts)
        pts_b = _resample_stroke(pts_b, n_pts)
        interp = [
            (int(pa[0] * (1-t) + pb[0] * t), int(pa[1] * (1-t) + pb[1] * t))
            for pa, pb in zip(pts_a, pts_b)
        ]
        morphed_strokes.append({"points": interp})

    # Interpolate dots
    dots_a = data_a.get("dots", [])
    dots_b = data_b.get("dots", [])
    n_dots = max(len(dots_a), len(dots_b))

    def pad_dots(lst, n):
        if not lst:
            return [(250, 250)] * n
        while len(lst) < n:
            lst = lst + [lst[-1]]
        return lst[:n]

    da = pad_dots(list(dots_a), n_dots)
    db = pad_dots(list(dots_b), n_dots)
    morphed_dots = [
        (int(a[0]*(1-t) + b[0]*t), int(a[1]*(1-t) + b[1]*t))
        for a, b in zip(da, db)
    ]

    color_a = data_a.get("render", {}).get("stroke_color", "#0a6cf1")
    color_b = data_b.get("render", {}).get("stroke_color", "#0a6cf1")

    def hex_to_rgb(h):
        h = h.lstrip("#")
        return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

    def rgb_to_hex(r, g, b):
        return "#{:02x}{:02x}{:02x}".format(int(r), int(g), int(b))

    ca, cb = hex_to_rgb(color_a), hex_to_rgb(color_b)
    mc = rgb_to_hex(ca[0]*(1-t)+cb[0]*t, ca[1]*(1-t)+cb[1]*t, ca[2]*(1-t)+cb[2]*t)

    return {
        "kolam_type": "morphed",
        "dots_count": len(morphed_dots),
        "dot_grid": "morphed",
        "symmetry_axes": 0,
        "shapes_detected": [],
        "line_style": "continuous",
        "stroke_order": [],
        "measurements": {"avg_spacing": 20},
        "dots": morphed_dots,
        "strokes": morphed_strokes,
        "render": {"stroke_color": mc, "stroke_width": 2},
    }


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 7 – BATCH EXPORT
# ─────────────────────────────────────────────────────────────────────────────

def build_batch_zip(patterns: List[Dict], include_png: bool = True,
                    include_json: bool = True, include_svg: bool = False) -> bytes:
    """
    Pack a list of kolam data dicts into a ZIP archive.
    Requires visualization module for PNG/SVG rendering.
    """
    from src.visualization import get_png_bytes, get_svg_string, get_json_string

    buf = io.BytesIO()
    with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as zf:
        for idx, data in enumerate(patterns):
            name = data.get("kolam_type", f"kolam_{idx}").replace(" ", "_")
            prefix = f"{idx+1:02d}_{name}"
            if include_json:
                zf.writestr(f"{prefix}.json", get_json_string(data))
            if include_png:
                png = get_png_bytes(data,
                                    stroke_color=data.get("render", {}).get("stroke_color"),
                                    stroke_width=data.get("render", {}).get("stroke_width", 2))
                zf.writestr(f"{prefix}.png", png)
            if include_svg:
                svg = get_svg_string(data,
                                     stroke_color=data.get("render", {}).get("stroke_color"),
                                     stroke_width=data.get("render", {}).get("stroke_width", 2))
                zf.writestr(f"{prefix}.svg", svg)
    buf.seek(0)
    return buf.read()


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 8 – DRAWING TUTORIAL MODE
# ─────────────────────────────────────────────────────────────────────────────

def get_tutorial_steps(data: Dict) -> List[Dict]:
    """
    Break a kolam into ordered tutorial steps.
    Each step contains the strokes drawn so far and a description.
    """
    strokes = data.get("strokes", [])
    dots = data.get("dots", [])
    steps = []

    # Step 0: place dots
    steps.append({
        "step": 0,
        "title": "Step 1 – Place the dots",
        "description": f"Draw {len(dots)} dots in a {data.get('dot_grid', 'N/A')} grid.",
        "strokes_so_far": [],
        "dots": dots,
        "highlight_stroke": None,
    })

    for i, stroke in enumerate(strokes):
        pts = stroke.get("points", [])
        steps.append({
            "step": i + 1,
            "title": f"Step {i+2} – Draw stroke {i+1}",
            "description": (
                f"Draw stroke {i+1} of {len(strokes)} "
                f"({len(pts)} points, "
                f"type: {stroke.get('type', 'line')})."
            ),
            "strokes_so_far": strokes[:i+1],
            "dots": dots,
            "highlight_stroke": stroke,
        })

    return steps


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 9 – STATISTICS DASHBOARD (data helpers)
# ─────────────────────────────────────────────────────────────────────────────

def compute_statistics(data: Dict) -> Dict:
    """
    Compute rich statistics for a kolam pattern.
    Returns a dict suitable for display in charts and tables.
    """
    dots = data.get("dots", [])
    strokes = data.get("strokes", [])

    # Stroke length distribution
    stroke_lengths = []
    for s in strokes:
        pts = s.get("points", [])
        length = sum(
            math.hypot(pts[i+1][0]-pts[i][0], pts[i+1][1]-pts[i][1])
            for i in range(len(pts)-1)
        )
        stroke_lengths.append(round(length, 1))

    # Stroke point count distribution
    stroke_point_counts = [len(s.get("points", [])) for s in strokes]

    # Dot nearest-neighbour distances
    nn_dists = []
    if len(dots) >= 2:
        pts_arr = np.array(dots, dtype=float)
        for i, d in enumerate(dots):
            dists = np.hypot(pts_arr[:, 0] - d[0], pts_arr[:, 1] - d[1])
            dists[i] = np.inf
            nn_dists.append(float(np.min(dists)))

    # Bounding box
    if dots:
        xs = [d[0] for d in dots]
        ys = [d[1] for d in dots]
        bbox = {"min_x": min(xs), "max_x": max(xs),
                "min_y": min(ys), "max_y": max(ys),
                "width": max(xs)-min(xs), "height": max(ys)-min(ys)}
    else:
        bbox = {}

    return {
        "n_dots": len(dots),
        "n_strokes": len(strokes),
        "stroke_lengths": stroke_lengths,
        "stroke_point_counts": stroke_point_counts,
        "total_path_length": round(sum(stroke_lengths), 1),
        "avg_stroke_length": round(np.mean(stroke_lengths), 1) if stroke_lengths else 0,
        "max_stroke_length": round(max(stroke_lengths), 1) if stroke_lengths else 0,
        "min_stroke_length": round(min(stroke_lengths), 1) if stroke_lengths else 0,
        "nn_distances": [round(d, 1) for d in nn_dists],
        "avg_nn_dist": round(float(np.mean(nn_dists)), 1) if nn_dists else 0,
        "bounding_box": bbox,
        "kolam_type": data.get("kolam_type", "unknown"),
        "dot_grid": data.get("dot_grid", "N/A"),
        "symmetry_axes": data.get("symmetry_axes", 0),
    }


# ─────────────────────────────────────────────────────────────────────────────
# FEATURE 10 – RANDOM PATTERN EXPLORER
# ─────────────────────────────────────────────────────────────────────────────

def generate_random_batch(n: int = 6, seed_offset: int = 0) -> List[Dict]:
    """
    Generate n random kolam patterns with varied parameters.
    Returns list of kolam data dicts.
    """
    from src.generator_v2 import generate_kolam

    grid_types = ["square", "hexagonal", "triangular", "rectangular"]
    pattern_types = ["sikku", "pulli", "diagonal", "mandala"]
    symmetries = ["none", "vertical", "horizontal", "both"]
    colors = [t["stroke"] for t in COLOR_THEMES.values()]

    results = []
    for i in range(n):
        rng = random.Random(seed_offset + i * 17 + 3)
        rows = rng.randint(3, 7)
        cols = rng.randint(3, 7)
        data = generate_kolam(
            grid_size=(rows, cols),
            grid_type=rng.choice(grid_types),
            pattern_type=rng.choice(pattern_types),
            spacing=rng.randint(18, 32),
            seed=seed_offset + i,
            connect_all=rng.random() < 0.2,
            connect_method=rng.choice(["greedy", "spiral"]),
            symmetry=rng.choice(symmetries),
            radial_order=rng.choice([0, 0, 0, 4, 6, 8]),
            smoothing_rounds=rng.randint(0, 2),
            stroke_color=rng.choice(colors),
            stroke_width=rng.randint(1, 3),
            offset_factor=round(rng.uniform(0.25, 0.5), 2),
        )
        results.append(data)
    return results
