import math
from collections import defaultdict
import numpy as np
import networkx as nx
from typing import List, Dict, Any, Tuple

class ComplexityAnalyzer:
    @staticmethod
    def _ccw(A: Dict[str, Any], B: Dict[str, Any], C: Dict[str, Any]) -> bool:
        return (C["y"] - A["y"]) * (B["x"] - A["x"]) > (B["y"] - A["y"]) * (C["x"] - A["x"])

    @staticmethod
    def _intersect(A: Dict[str, Any], B: Dict[str, Any], C: Dict[str, Any], D: Dict[str, Any]) -> bool:
        return ComplexityAnalyzer._ccw(A, C, D) != ComplexityAnalyzer._ccw(B, C, D) and \
               ComplexityAnalyzer._ccw(A, B, C) != ComplexityAnalyzer._ccw(A, B, D)

    @staticmethod
    def _build_networkx_graph(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> nx.Graph:
        G = nx.Graph()
        for n in nodes:
            G.add_node(n["id"], x=n["x"], y=n["y"])
        for e in edges:
            G.add_edge(e["source"], e["target"])
        return G

    @staticmethod
    def analyze_loops(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Calculates Betti 1 loop number (independent cycles) using cycle basis algorithms.
        """
        if not nodes or not edges:
            return {"totalLoops": 0, "hierarchy": "Simple", "loops": []}

        G = ComplexityAnalyzer._build_networkx_graph(nodes, edges)
        
        # Betti 1 (independent cycles number) = E - V + C
        V = G.number_of_nodes()
        E = G.number_of_edges()
        C = nx.number_connected_components(G)
        faces = max(0, E - V + C)
        
        hierarchy = "Simple"
        if faces > 8:
            hierarchy = "Complex Nested"
        elif faces > 3:
            hierarchy = "Intermediate"
            
        # Draw loops centers using the actual cycle coordinate centroids
        loops_vis = []
        try:
            cycles = nx.cycle_basis(G)
            for i, cycle in enumerate(cycles[:15]):
                cx_sum = sum(G.nodes[n]["x"] for n in cycle)
                cy_sum = sum(G.nodes[n]["y"] for n in cycle)
                c_len = len(cycle)
                if c_len > 0:
                    cx = cx_sum / c_len
                    cy = cy_sum / c_len
                    loops_vis.append({
                        "x": int(cx),
                        "y": int(cy),
                        "radius": int(15 + c_len * 1.5)
                    })
        except Exception:
            pass

        return {
            "totalLoops": faces,
            "hierarchy": hierarchy,
            "loops": loops_vis
        }

    @staticmethod
    def analyze_density(nodes: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Calculates spatial node clustering metrics.
        """
        if not nodes:
            return {"densityIndex": 0.0, "clustering": "Sparse", "heatmap": []}

        xs = [n["x"] for n in nodes]
        ys = [n["y"] for n in nodes]
        
        width = max(xs) - min(xs) if len(xs) > 1 else 0
        height = max(ys) - min(ys) if len(ys) > 1 else 0
        area = width * height
        
        density = 0.0
        if area > 0:
            density = (len(nodes) / area) * 10000.0  # Normalized block density
            
        clustering = "Sparse"
        if density > 4.5:
            clustering = "Highly Clustered"
        elif density > 1.8:
            clustering = "Moderate"
            
        return {
            "densityIndex": round(density, 2),
            "clustering": clustering,
            "heatmap": nodes
        }

    @staticmethod
    def analyze_crossings(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Detects planar intersection crossings of drawn edges.
        """
        if not nodes or not edges:
            return {"totalCrossings": 0, "complexity": "Planar", "intersections": []}

        node_map = {n["id"]: n for n in nodes}
        intersections = []
        
        for i in range(len(edges)):
            for j in range(i + 1, len(edges)):
                e1 = edges[i]
                e2 = edges[j]
                
                # Check for shared vertices
                if e1["source"] == e2["source"] or e1["source"] == e2["target"] or \
                   e1["target"] == e2["source"] or e1["target"] == e2["target"]:
                    continue
                    
                A = node_map.get(e1["source"])
                B = node_map.get(e1["target"])
                C = node_map.get(e2["source"])
                D = node_map.get(e2["target"])
                
                if A and B and C and D:
                    if ComplexityAnalyzer._intersect(A, B, C, D):
                        # Geometric intersection coordinate calculation
                        # Line 1: A -> B, Line 2: C -> D
                        ix = (A["x"] + B["x"] + C["x"] + D["x"]) / 4.0
                        iy = (A["y"] + B["y"] + C["y"] + D["y"]) / 4.0
                        intersections.append({"x": int(ix), "y": int(iy)})
                        
        count = len(intersections)
        complexity_label = "Planar"
        if count > 8:
            complexity_label = "Highly Entangled"
        elif count > 0:
            complexity_label = "Non-Planar"

        return {
            "totalCrossings": count,
            "complexity": complexity_label,
            "intersections": intersections
        }

    @staticmethod
    def compute_difficulty(loops_data: Dict[str, Any], 
                           density_data: Dict[str, Any], 
                           crossings_data: Dict[str, Any]) -> Dict[str, Any]:
        """
        Aggregates loop density, crossing complexity, and spatial scale to calculate overall drawing difficulty.
        """
        loops = loops_data.get("totalLoops", 0)
        density = density_data.get("densityIndex", 0.0)
        crossings = crossings_data.get("totalCrossings", 0)
        
        score = min(100.0, (loops * 4.5) + (density * 6.5) + (crossings * 3.5))
        
        level = "Beginner"
        if score > 70.0:
            level = "Expert"
        elif score > 40.0:
            level = "Advanced"
        elif score > 15.0:
            level = "Intermediate"
            
        chart_data = [
            {"factor": "Loops", "value": int(min(100, loops * 6))},
            {"factor": "Density", "value": int(min(100, density * 12))},
            {"factor": "Crossings", "value": int(min(100, crossings * 7))},
            {"factor": "Scale", "value": int(min(100, 45 + density * 2.5))}
        ]

        return {
            "level": level,
            "score": round(score / 10.0, 1),  # Map to 1.0 - 10.0 range
            "chartData": chart_data
        }
