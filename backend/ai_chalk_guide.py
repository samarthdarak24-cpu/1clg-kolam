import math
from typing import List, Dict, Any

class ChalkGuideGenerator:
    @staticmethod
    def generate_dot_layout(nodes: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Extracts dot placement guidance and grid specifications.
        """
        if not nodes:
            return {"dotsCount": 0, "gridType": "N/A", "instructions": "No nodes available", "dots": []}
            
        xs = [n["x"] for n in nodes]
        ys = [n["y"] for n in nodes]
        
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        
        grid_width = max_x - min_x
        dots_count = len(nodes)
        grid_side = int(math.sqrt(dots_count))
        grid_type = f"{grid_side}x{grid_side} Grid" if dots_count >= 4 else "Freeform Grid"
        
        spacing = max(10, round(grid_width / max(1, grid_side - 1)))
        instructions = f"Place {dots_count} dots in a {grid_type} layout. Spacing should be approximately {spacing} pixels apart."
        
        return {
            "dotsCount": dots_count,
            "gridType": grid_type,
            "instructions": instructions,
            "dots": [{"x": n["x"], "y": n["y"]} for n in nodes]
        }

    @staticmethod
    def generate_stroke_order(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]]) -> Dict[str, Any]:
        """
        Generates drawing strokes in a logically continuous Eulerian sequence (greedy vertex connection).
        """
        if not nodes or not edges:
            return {"stepsCount": 0, "sequence": []}
            
        sequence = []
        visited = set()
        current_node = nodes[0]["id"]
        
        while len(sequence) < len(edges):
            next_edge = None
            for e in edges:
                e_id = f"{min(e['source'], e['target'])}-{max(e['source'], e['target'])}"
                if e_id not in visited:
                    if e["source"] == current_node:
                        next_edge = (e, e["target"])
                        break
                    elif e["target"] == current_node:
                        next_edge = (e, e["source"])
                        break
            
            if next_edge:
                e, next_n = next_edge
                e_id = f"{min(e['source'], e['target'])}-{max(e['source'], e['target'])}"
                visited.add(e_id)
                sequence.append({
                    "stepNumber": len(sequence) + 1,
                    "source": e["source"],
                    "target": e["target"]
                })
                current_node = next_n
            else:
                found_new = False
                for e in edges:
                    e_id = f"{min(e['source'], e['target'])}-{max(e['source'], e['target'])}"
                    if e_id not in visited:
                        visited.add(e_id)
                        sequence.append({
                            "stepNumber": len(sequence) + 1,
                            "source": e["source"],
                            "target": e["target"]
                        })
                        current_node = e["target"]
                        found_new = True
                        break
                if not found_new:
                    break
                    
        return {
            "stepsCount": len(sequence),
            "sequence": sequence
        }

    @staticmethod
    def generate_drawing_steps(nodes: List[Dict[str, Any]], edges: List[Dict[str, Any]], 
                               width: int = 600, height: int = 600) -> Dict[str, Any]:
        """
        Generates 4 distinct visual phases containing vector subsets of SVGs.
        """
        if not nodes or not edges:
            return {"steps": []}
            
        total_edges = len(edges)
        quarter = max(1, total_edges // 4)
        node_map = {n["id"]: n for n in nodes}
        
        step_descriptions = [
            "Lay down the fundamental base dot grid framework.",
            "Connect the primary central loop structures to secure the shape.",
            "Draw the secondary outer floral petals / symmetric loops.",
            "Complete final structural curves and outline details."
        ]
        
        steps = []
        for i in range(4):
            limit = min(total_edges, (i + 1) * quarter)
            if i == 3:
                limit = total_edges
                
            # Compile SVG paths up to this limit
            svg_subset = f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {width} {height}">\n'
            # Draw all dots in grid
            for n in nodes:
                svg_subset += f'  <circle cx="{n["x"]}" cy="{n["y"]}" r="3.5" fill="#f43f5e" opacity="0.85"/>\n'
                
            # Draw edges up to this phase limit
            for e in edges[:limit]:
                n1 = node_map.get(e["source"])
                n2 = node_map.get(e["target"])
                if n1 and n2:
                    svg_subset += f'  <line x1="{n1["x"]}" y1="{n1["y"]}" x2="{n2["x"]}" y2="{n2["y"]}" stroke="#06b6d4" stroke-width="2" stroke-linecap="round"/>\n'
            svg_subset += '</svg>'

            steps.append({
                "phase": i + 1,
                "title": f"Phase {i + 1}: " + ["Grid & Anchor", "Core Outline", "Symmetry Expansion", "Final Detailing"][i],
                "description": step_descriptions[i],
                "activeEdgesCount": limit,
                "durationMinutes": max(1, round(limit * 0.4)),
                "svgSubset": svg_subset
            })
            
        return {"steps": steps}

    @staticmethod
    def generate_export_formats() -> Dict[str, Any]:
        return {
            "pdfUrl": "/api/export/pdf",
            "svgUrl": "/api/export/svg",
            "pngUrl": "/api/export/png",
            "printReady": True,
            "dimensions": "A4 Portrait",
            "recommendedChalkType": "Powdered rice flour / calcium carbonate white chalk"
        }
