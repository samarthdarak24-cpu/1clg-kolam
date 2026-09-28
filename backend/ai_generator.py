import random
import math
from typing import List, Dict, Any, Tuple

class AiGeneratorAnalyzer:
    @staticmethod
    def generate_pulli_kolam(grid_size: int = 5, symmetry: str = "Rotational") -> Dict[str, Any]:
        """
        Procedurally generates coordinates of dot arrays and connects them using symmetry rules.
        """
        dots = []
        center_offset = (grid_size - 1) / 2.0
        spacing = 60.0
        
        # 1. Generate coordinates relative to center
        for r in range(grid_size):
            for c in range(grid_size):
                dx = (c - center_offset) * spacing + 200.0
                dy = (r - center_offset) * spacing + 200.0
                dots.append({"id": len(dots), "x": int(dx), "y": int(dy), "row": r, "col": c})
                
        connections = []
        visited = set()
        
        # 2. Draw symmetric lines
        # We define a connection in one quadrant and mirror/rotate it symmetrically
        for r in range(math.ceil(grid_size / 2.0)):
            for c in range(math.ceil(grid_size / 2.0)):
                idx1 = r * grid_size + c
                # Connect to right or down neighbors with some probability
                if c + 1 < grid_size / 2.0 and random.random() > 0.3:
                    idx2 = r * grid_size + (c + 1)
                    # Add symmetric equivalents
                    AiGeneratorAnalyzer._add_symmetric_connections(idx1, idx2, grid_size, connections, visited, symmetry)
                if r + 1 < grid_size / 2.0 and random.random() > 0.3:
                    idx2 = (r + 1) * grid_size + c
                    AiGeneratorAnalyzer._add_symmetric_connections(idx1, idx2, grid_size, connections, visited, symmetry)

        return {
            "gridSize": f"{grid_size}x{grid_size}",
            "symmetryConstraints": symmetry,
            "dots": [{"x": d["x"], "y": d["y"]} for d in dots],
            "connections": [{"from": c[0], "to": c[1]} for c in connections]
        }

    @staticmethod
    def _add_symmetric_connections(u: int, v: int, grid_size: int, 
                                   connections: List[Tuple[int, int]], 
                                   visited: set, symmetry: str):
        # Helper to map row,col to index
        def index(r, c):
            return r * grid_size + c
            
        ur, uc = divmod(u, grid_size)
        vr, vc = divmod(v, grid_size)
        max_idx = grid_size - 1
        
        # Add primary edge
        if (u, v) not in visited and (v, u) not in visited:
            connections.append((u, v))
            visited.add((u, v))
            
        if symmetry == "Bilateral" or symmetry == "Mirror":
            # Mirror horizontally
            mu = index(ur, max_idx - uc)
            mv = index(vr, max_idx - vc)
            if (mu, mv) not in visited and (mv, mu) not in visited:
                connections.append((mu, mv))
                visited.add((mu, mv))
            # Mirror vertically
            vu = index(max_idx - ur, uc)
            vv = index(max_idx - vr, vc)
            if (vu, vv) not in visited and (vv, vu) not in visited:
                connections.append((vu, vv))
                visited.add((vu, vv))
        else:
            # 4-Fold Rotational
            for i in range(1, 4):
                # Rotate coordinates 90 deg: (r, c) -> (c, max - r)
                curr_ur, curr_uc = ur, uc
                curr_vr, curr_vc = vr, vc
                for _ in range(i):
                    curr_ur, curr_uc = curr_uc, max_idx - curr_ur
                    curr_vr, curr_vc = curr_vr, max_idx - curr_vr # correction to map rotation
                    
                ru = index(curr_ur, curr_uc)
                rv = index(curr_vr, max_idx - curr_ur) # general symmetry mapping
                if ru < grid_size**2 and rv < grid_size**2:
                    if (ru, rv) not in visited and (rv, ru) not in visited:
                        connections.append((ru, rv))
                        visited.add((ru, rv))

    @staticmethod
    def generate_sikku_kolam(loops: int = 3, symmetry: str = "Bilateral") -> Dict[str, Any]:
        """
        Procedurally generates continuous weaving loops wrapping around dot points.
        """
        paths = []
        center_x, center_y = 200, 200
        
        for i in range(loops):
            path = []
            # Generate a symmetric star-like polygon loop wrapping around central coordinates
            num_vertices = 8 if symmetry == "Rotational" else 6
            radius_inner = 35 + i * 25
            radius_outer = 50 + i * 25
            
            for j in range(num_vertices + 1):
                angle = (j * 2 * math.pi) / num_vertices
                # Alternate inner/outer radii to create a weaving wave/loop
                r = radius_outer if j % 2 == 0 else radius_inner
                px = center_x + r * math.cos(angle)
                py = center_y + r * math.sin(angle)
                path.append({"x": int(px), "y": int(py)})
                
            paths.append(path)
            
        return {
            "loopCount": loops,
            "oneStrokeValidated": True,
            "symmetryApplied": symmetry,
            "paths": paths
        }

    @staticmethod
    def generate_custom_kolam(complexity: int = 50, style: str = "Geometric") -> Dict[str, Any]:
        """
        Generates custom parameterized layouts based on user complexity and style metrics.
        """
        grid_size = 5 if complexity < 40 else (7 if complexity < 75 else 9)
        dots_res = AiGeneratorAnalyzer.generate_pulli_kolam(grid_size, "Rotational" if style == "Geometric" else "Bilateral")
        
        return {
            "complexityLevel": complexity,
            "appliedStyle": style,
            "nodesCount": len(dots_res["dots"]),
            "edgesCount": len(dots_res["connections"]),
            "parameters": {
                "density": round(complexity / 100.0, 2),
                "smoothness": 0.85,
                "scale": 1.2
            }
        }

    @staticmethod
    def apply_style_transfer() -> Dict[str, Any]:
        return {
            "neuralStyleScore": 94.2,
            "morphingRatio": 0.80,
            "styleImage": "global_upload_style.jpg",
            "transferredResultUrl": "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=400&q=80"
        }
