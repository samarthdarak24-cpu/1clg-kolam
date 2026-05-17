"""
Procedural Kolam Generator with multiple algorithm options
"""

import random
from typing import Dict, List, Tuple, Optional
from enum import Enum
import numpy as np


class PatternType(Enum):
    """Kolam pattern types"""
    SIKKU = "sikku"
    PULLI = "pulli"
    FREEHAND = "freehand"
    SIKKU_MANDALA = "sikku_mandala"
    DIAGONAL = "diagonal"


class GridType(Enum):
    """Grid types"""
    SQUARE = "square"
    TRIANGULAR = "triangular"
    HEXAGONAL = "hexagonal"
    RECTANGULAR = "rectangular"
    RANDOM = "random"


class GenerationMethod(Enum):
    """Generation methods"""
    RULE_BASED = "rule_based"
    PROCEDURAL = "procedural"
    RECURSIVE = "recursive"
    RANDOM_WALK = "random_walk"


def generate_grid(grid_type: str, rows: int, cols: int, spacing: int = 20,
                 center: Tuple[int, int] = (0, 0)) -> List[Tuple[int, int]]:
    """
    Generate dot grid based on type
    
    Args:
        grid_type: Type of grid ('square', 'triangular', 'hexagonal', 'rectangular', 'random')
        rows: Number of rows
        cols: Number of columns
        spacing: Spacing between dots
        center: Center point for the grid
    
    Returns:
        List of (x, y) dot coordinates
    """
    dots = []
    cx, cy = center
    
    if grid_type == GridType.SQUARE.value:
        for r in range(rows):
            for c in range(cols):
                x = cx + (c - cols // 2) * spacing
                y = cy + (r - rows // 2) * spacing
                dots.append((x, y))
                
    elif grid_type == GridType.RECTANGULAR.value:
        for r in range(rows):
            for c in range(cols):
                x = cx + c * spacing
                y = cy + r * spacing
                dots.append((x, y))
                
    elif grid_type == GridType.TRIANGULAR.value:
        h = int(spacing * 0.866)  # height of equilateral triangle
        for r in range(rows):
            offset = (r % 2) * (spacing // 2)
            for c in range(r + 1):
                x = cx + c * spacing - r * spacing // 2 + offset
                y = cy + r * h - rows * h // 2
                dots.append((x, y))
                
    elif grid_type == GridType.HEXAGONAL.value:
        h = int(spacing * 0.866)
        w = int(spacing * 1.5)
        for r in range(rows):
            offset = (r % 2) * (spacing // 2)
            for c in range(cols):
                x = cx + c * w + offset - cols * w // 2
                y = cy + r * h - rows * h // 2
                dots.append((x, y))
                
    elif grid_type == GridType.RANDOM.value:
        random.seed(None)
        for _ in range(rows * cols):
            x = cx + random.randint(-cols//2 * spacing, cols//2 * spacing)
            y = cy + random.randint(-rows//2 * spacing, rows//2 * spacing)
            dots.append((x, y))
    
    return dots


def generate_sikku_pattern(dots: List[Tuple[int, int]], spacing: int,
                          offset_factor: float = 0.35) -> List[Dict]:
    """
    Generate sikku (loop) pattern - wraps around each dot
    
    Args:
        dots: List of dot coordinates
        spacing: Spacing between dots
        offset_factor: Offset factor for sikku loops
    
    Returns:
        List of stroke dictionaries
    """
    strokes = []
    offset = int(max(4, spacing * offset_factor))
    
    for (x, y) in dots:
        # Create a diamond/loop pattern around each dot
        pts = [
            (x - offset, y),
            (x, y - offset),
            (x + offset, y),
            (x, y + offset),
            (x - offset, y)
        ]
        strokes.append({'points': pts, 'type': 'sikku_loop'})
    
    return strokes


def generate_pulli_pattern(dots: List[Tuple[int, int]]) -> List[Dict]:
    """
    Generate pulli (dot-connection) pattern - connects adjacent dots
    
    Args:
        dots: List of dot coordinates
    
    Returns:
        List of stroke dictionaries
    """
    if not dots:
        return []
    
    # Sort dots by position
    sorted_dots = sorted(dots, key=lambda p: (p[1], p[0]))
    
    strokes = []
    
    # Group by rows (similar y values)
    rows = []
    row = [sorted_dots[0]]
    for i in range(1, len(sorted_dots)):
        if abs(sorted_dots[i][1] - row[-1][1]) <= 10:
            row.append(sorted_dots[i])
        else:
            rows.append(sorted(row))
            row = [sorted_dots[i]]
    rows.append(sorted(row))
    
    # Connect dots in each row
    for r in rows:
        if len(r) >= 2:
            strokes.append({'points': r, 'type': 'horizontal_line'})
    
    # Connect dots in each column
    cols_dict = {}
    for dot in sorted_dots:
        x_key = (dot[0] // 20) * 20  # Group by approximate x
        if x_key not in cols_dict:
            cols_dict[x_key] = []
        cols_dict[x_key].append(dot)
    
    for col_dots in cols_dict.values():
        if len(col_dots) >= 2:
            col_dots_sorted = sorted(col_dots, key=lambda p: p[1])
            strokes.append({'points': col_dots_sorted, 'type': 'vertical_line'})
    
    return strokes


def generate_diagonal_pattern(dots: List[Tuple[int, int]]) -> List[Dict]:
    """
    Generate diagonal pattern
    
    Args:
        dots: List of dot coordinates
    
    Returns:
        List of stroke dictionaries
    """
    strokes = []
    
    # Sort dots
    sorted_dots = sorted(dots, key=lambda p: (p[1], p[0]))
    
    # Create diagonal connections
    for i in range(len(sorted_dots) - 1):
        for j in range(i + 1, len(sorted_dots)):
            p1 = sorted_dots[i]
            p2 = sorted_dots[j]
            
            # Check if diagonal (equal x and y differences)
            dx = abs(p1[0] - p2[0])
            dy = abs(p1[1] - p2[1])
            
            if dx > 0 and dy > 0 and abs(dx - dy) < 20:
                strokes.append({'points': [p1, p2], 'type': 'diagonal'})
    
    return strokes


def generate_mandala_pattern(dots: List[Tuple[int, int]], spacing: int,
                             radial_order: int = 6) -> List[Dict]:
    """
    Generate sikku mandala (radial) pattern
    
    Args:
        dots: List of dot coordinates
        spacing: Spacing between dots
        radial_order: Number of radial repetitions
    
    Returns:
        List of stroke dictionaries
    """
    if not dots:
        return []
    
    strokes = []
    
    # Find center
    xs = [d[0] for d in dots]
    ys = [d[1] for d in dots]
    cx = np.mean(xs)
    cy = np.mean(ys)
    
    # Sort dots by distance from center
    dots_with_dist = [(d, np.hypot(d[0] - cx, d[1] - cy)) for d in dots]
    dots_with_dist.sort(key=lambda x: x[1])
    
    # Create radial patterns
    for dot, dist in dots_with_dist:
        angle = np.arctan2(dot[1] - cy, dot[0] - cx)
        
        # Create loop at this angle
        offset = spacing * 0.4
        pts = []
        for k in range(radial_order + 1):
            a = angle + 2 * np.pi * k / radial_order
            px = dot[0] + offset * np.cos(a)
            py = dot[1] + offset * np.sin(a)
            pts.append((int(px), int(py)))
        
        strokes.append({'points': pts, 'type': 'radial_loop'})
    
    return strokes


def generate_connect_all(dots: List[Tuple[int, int]], method: str = "greedy") -> List[Dict]:
    """
    Generate pattern connecting all dots in a path
    
    Args:
        dots: List of dot coordinates
        method: Connection method ('greedy', 'nearest', 'spiral')
    
    Returns:
        List of stroke dictionaries
    """
    if not dots:
        return []
    
    if method == "greedy":
        # Greedy nearest neighbor
        remaining = dots[:]
        path = [remaining.pop(0)]
        
        while remaining:
            last = path[-1]
            next_idx = min(
                range(len(remaining)),
                key=lambda i: (remaining[i][0] - last[0])**2 + (remaining[i][1] - last[1])**2
            )
            path.append(remaining.pop(next_idx))
        
        return [{'points': path, 'type': 'connect_all'}]
    
    elif method == "spiral":
        # Spiral from outside to inside
        sorted_dots = sorted(dots, key=lambda p: p[1])
        return [{'points': sorted_dots, 'type': 'connect_all'}]
    
    else:
        # Default: connect in order
        return [{'points': dots, 'type': 'connect_all'}]


def apply_symmetry(strokes: List[Dict], symmetry: str, radial_order: int = 0) -> List[Dict]:
    """
    Apply symmetry transformations to strokes
    
    Args:
        strokes: List of stroke dictionaries
        symmetry: Symmetry type ('vertical', 'horizontal', 'radial')
        radial_order: Order of radial symmetry
    
    Returns:
        List of transformed strokes
    """
    if symmetry == "none" and radial_order <= 1:
        return strokes
    
    new_strokes = []
    
    for stroke in strokes:
        pts = stroke.get('points', [])
        if not pts:
            continue
        
        # Calculate center
        xs = [p[0] for p in pts]
        ys = [p[1] for p in pts]
        cx = np.mean(xs)
        cy = np.mean(ys)
        
        # Vertical reflection
        if symmetry in ('vertical', 'both'):
            reflected = [(-(x - cx) + cx, y) for (x, y) in pts]
            new_strokes.append({'points': reflected, 'type': stroke.get('type', 'unknown') + '_v_reflect'})
        
        # Horizontal reflection
        if symmetry in ('horizontal', 'both'):
            reflected = [(x, -(y - cy) + cy) for (x, y) in pts]
            new_strokes.append({'points': reflected, 'type': stroke.get('type', 'unknown') + '_h_reflect'})
        
        # Radial symmetry
        if radial_order > 1:
            for k in range(1, radial_order):
                angle = 2 * np.pi * k / radial_order
                cos_a = np.cos(angle)
                sin_a = np.sin(angle)
                
                rotated = []
                for (x, y) in pts:
                    nx = cos_a * (x - cx) - sin_a * (y - cy) + cx
                    ny = sin_a * (x - cx) + cos_a * (y - cy) + cy
                    rotated.append((int(nx), int(ny)))
                
                new_strokes.append({'points': rotated, 'type': stroke.get('type', 'unknown') + f'_rot_{k}'})
    
    return new_strokes


def chaikin_smooth(points: List[Tuple[int, int]], rounds: int = 1) -> List[Tuple[int, int]]:
    """
    Apply Chaikin smoothing to points
    
    Args:
        points: List of (x, y) coordinates
        rounds: Number of smoothing rounds
    
    Returns:
        Smoothed points
    """
    if rounds <= 0 or len(points) < 3:
        return points
    
    pts = [(float(x), float(y)) for (x, y) in points]
    
    for _ in range(rounds):
        new_pts = [pts[0]]
        for i in range(len(pts) - 1):
            p = pts[i]
            q = pts[i + 1]
            
            Q = (0.75 * p[0] + 0.25 * q[0], 0.75 * p[1] + 0.25 * q[1])
            R = (0.25 * p[0] + 0.75 * q[0], 0.25 * p[1] + 0.75 * q[1])
            
            new_pts.extend([Q, R])
        
        new_pts.append(pts[-1])
        pts = new_pts
    
    return [(int(x), int(y)) for (x, y) in pts]


def generate_kolam(
    grid_size: Tuple[int, int] = (4, 4),
    grid_type: str = "square",
    pattern_type: str = "sikku",
    spacing: int = 20,
    seed: int = 0,
    connect_all: bool = False,
    connect_method: str = "greedy",
    symmetry: str = "none",
    radial_order: int = 0,
    smoothing_rounds: int = 0,
    stroke_color: str = "#0a6cf1",
    stroke_width: int = 2,
    offset_factor: float = 0.35,
    stroke_passes: int = 1,
) -> Dict:
    """
    Generate a Kolam pattern with customizable options
    
    Args:
        grid_size: (rows, cols) for grid
        grid_type: Type of grid ('square', 'triangular', 'hexagonal', 'rectangular')
        pattern_type: Pattern type ('sikku', 'pulli', 'diagonal', 'mandala')
        spacing: Spacing between dots
        seed: Random seed
        connect_all: Whether to connect all dots
        connect_method: Method for connecting ('greedy', 'spiral')
        symmetry: Symmetry type ('none', 'vertical', 'horizontal', 'both')
        radial_order: Order of radial symmetry
        smoothing_rounds: Chaikin smoothing rounds
        stroke_color: Color for strokes
        stroke_width: Width of strokes
        offset_factor: Offset factor for sikku patterns
        stroke_passes: Number of stroke passes
    
    Returns:
        Kolam data dictionary
    """
    random.seed(seed)
    np.random.seed(seed)
    
    rows, cols = grid_size
    
    # Generate grid
    dots = generate_grid(grid_type, rows, cols, spacing)
    
    # Generate strokes based on pattern type
    if connect_all:
        strokes = generate_connect_all(dots, method=connect_method)
    elif pattern_type == PatternType.SIKKU.value:
        strokes = generate_sikku_pattern(dots, spacing, offset_factor)
    elif pattern_type == PatternType.PULLI.value:
        strokes = generate_pulli_pattern(dots)
    elif pattern_type == PatternType.DIAGONAL.value:
        strokes = generate_diagonal_pattern(dots)
    elif pattern_type == PatternType.SIKKU_MANDALA.value:
        strokes = generate_mandala_pattern(dots, spacing, radial_order if radial_order > 1 else 6)
    else:
        strokes = generate_pulli_pattern(dots)
    
    # Apply symmetry
    strokes = apply_symmetry(strokes, symmetry, radial_order)
    
    # Apply smoothing
    if smoothing_rounds > 0:
        for stroke in strokes:
            pts = stroke.get('points', [])
            if len(pts) >= 3:
                stroke['points'] = chaikin_smooth(pts, smoothing_rounds)
    
    # Apply stroke passes
    if stroke_passes > 1:
        strokes = strokes * stroke_passes
    
    return {
        'kolam_type': pattern_type,
        'dots_count': len(dots),
        'dot_grid': f"{rows}x{cols}",
        'grid_type': grid_type,
        'symmetry_axes': 2 if symmetry != 'none' else (radial_order if radial_order > 1 else 0),
        'shapes_detected': ['arc'],
        'line_style': 'continuous',
        'stroke_order': [],
        'measurements': {'avg_spacing': spacing},
        'dots': dots,
        'strokes': strokes,
        'render': {
            'stroke_color': stroke_color,
            'stroke_width': stroke_width
        },
        'generation_params': {
            'grid_size': grid_size,
            'grid_type': grid_type,
            'pattern_type': pattern_type,
            'spacing': spacing,
            'seed': seed,
            'connect_all': connect_all,
            'connect_method': connect_method,
            'symmetry': symmetry,
            'radial_order': radial_order,
            'smoothing_rounds': smoothing_rounds,
            'offset_factor': offset_factor,
            'stroke_passes': stroke_passes,
        }
    }

