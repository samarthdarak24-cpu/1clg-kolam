import cv2
import numpy as np
import base64
import networkx as nx
from typing import List, Tuple, Dict, Any

def image_to_base64(img: np.ndarray) -> str:
    _, encoded = cv2.imencode('.png', img)
    base64_str = base64.b64encode(encoded.tobytes()).decode('utf-8')
    return f"data:image/png;base64,{base64_str}"

def get_skeleton(img_gray: np.ndarray) -> np.ndarray:
    """Computes morphological skeletonization of the grayscale image."""
    _, thresh = cv2.threshold(img_gray, 0, 255, cv2.THRESH_BINARY + cv2.THRESH_OTSU)
    # Ensure background is black and drawing lines are white
    white_pixels = np.sum(thresh == 255)
    black_pixels = np.sum(thresh == 0)
    if white_pixels > black_pixels:
        thresh = cv2.bitwise_not(thresh)
    
    # Morphological thinning loop (skeletonization)
    skeleton = np.zeros(thresh.shape, dtype=np.uint8)
    element = cv2.getStructuringElement(cv2.MORPH_CROSS, (3, 3))
    temp = thresh.copy()
    
    while True:
        eroded = cv2.erode(temp, element)
        temp2 = cv2.dilate(eroded, element)
        temp2 = cv2.subtract(temp, temp2)
        skeleton = cv2.bitwise_or(skeleton, temp2)
        temp = eroded.copy()
        if cv2.countNonZero(temp) == 0:
            break
            
    return skeleton

def points_to_svg_path(points: List[Tuple[int, int]]) -> str:
    if len(points) < 2:
        return ""
    d_path = f"M {points[0][0]},{points[0][1]}"
    if len(points) == 2:
        d_path += f" L {points[1][0]},{points[1][1]}"
        return d_path
        
    for i in range(1, len(points) - 1):
        mx = (points[i][0] + points[i+1][0]) / 2
        my = (points[i][1] + points[i+1][1]) / 2
        d_path += f" Q {points[i][0]},{points[i][1]} {mx},{my}"
    d_path += f" L {points[-1][0]},{points[-1][1]}"
    return d_path

class PatternDetector:
    @staticmethod
    def _build_skeleton_graph(skeleton: np.ndarray) -> Tuple[nx.Graph, Dict[Tuple[int, int], int]]:
        """
        Converts white skeleton pixel structures into a NetworkX Graph.
        """
        G = nx.Graph()
        h, w = skeleton.shape
        y_indices, x_indices = np.where(skeleton > 0)
        pixel_set = set(zip(x_indices, y_indices))
        
        # Keep track of neighbor counts to identify nodes (degree != 2)
        node_coords = []
        for x, y in pixel_set:
            # Check 8-neighborhood
            neighbors = []
            for dx in [-1, 0, 1]:
                for dy in [-1, 0, 1]:
                    if dx == 0 and dy == 0:
                        continue
                    nx_pt = (x + dx, y + dy)
                    if nx_pt in pixel_set:
                        neighbors.append(nx_pt)
            
            # Nodes are endpoints (1 neighbor) or junctions (>=3 neighbors)
            # Pixels with 2 neighbors form curve edges
            if len(neighbors) != 2:
                node_coords.append((x, y))
                
        # Cluster nodes that are close to handle pixelation blobs
        clustered_nodes = []
        used = set()
        for pt in node_coords:
            if pt in used:
                continue
            cluster = [pt]
            for other in node_coords:
                if other in used or other == pt:
                    continue
                if np.hypot(pt[0] - other[0], pt[1] - other[1]) < 12.0:
                    cluster.append(other)
            used.update(cluster)
            cx = int(np.mean([p[0] for p in cluster]))
            cy = int(np.mean([p[1] for p in cluster]))
            clustered_nodes.append((cx, cy))
            
        # Map node coordinates to ID
        node_map = {pt: idx for idx, pt in enumerate(clustered_nodes)}
        for pt, idx in node_map.items():
            G.add_node(idx, pos=pt, x=pt[0], y=pt[1])
            
        # Add edges by tracing paths along skeleton pixels
        visited_pixels = set()
        for node_pt, u in node_map.items():
            # Find neighboring skeleton pixels
            x, y = node_pt
            for dx in [-1, 0, 1]:
                for dy in [-1, 0, 1]:
                    if dx == 0 and dy == 0:
                        continue
                    start_px = (x + dx, y + dy)
                    if start_px in pixel_set and start_px not in visited_pixels:
                        # Trace curve until we hit another node
                        path = [node_pt, start_px]
                        curr = start_px
                        visited_pixels.add(curr)
                        
                        while True:
                            # Find next neighbors that are not in path
                            neighbors = []
                            for ndx in [-1, 0, 1]:
                                for ndy in [-1, 0, 1]:
                                    if ndx == 0 and ndy == 0:
                                        continue
                                    npx = (curr[0] + ndx, curr[1] + ndy)
                                    if npx in pixel_set and npx not in path:
                                        neighbors.append(npx)
                            
                            # Check if near a registered node
                            found_close_node = None
                            for node_coord, v in node_map.items():
                                if np.hypot(curr[0] - node_coord[0], curr[1] - node_coord[1]) < 8.0:
                                    found_close_node = v
                                    break
                                    
                            if found_close_node is not None and found_close_node != u:
                                G.add_edge(u, found_close_node, path=path)
                                break
                            
                            if not neighbors:
                                # End of path (dead end)
                                break
                                
                            curr = neighbors[0]
                            path.append(curr)
                            visited_pixels.add(curr)
                            
        return G, node_map

    @staticmethod
    def detect_curves(image_bytes: bytes, approx_epsilon: float = 1.0) -> Dict[str, Any]:
        """Traces topological skeleton components and generates simplified Bezier curves."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"success": False, "error": "Invalid image format"}

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        skeleton = get_skeleton(gray)
        G, _ = PatternDetector._build_skeleton_graph(skeleton)
        
        curves: List[List[Tuple[int, int]]] = []
        svg_paths: List[str] = []
        
        vis_img = img.copy()
        colors = [(244, 63, 94), (6, 182, 212), (245, 158, 11), (236, 72, 153), (16, 185, 129), (139, 92, 246)]
        
        for idx, (u, v, data) in enumerate(G.edges(data=True)):
            path_pts = data.get("path", [])
            if len(path_pts) < 3:
                continue
                
            # Simplify curve points using epsilon-approx
            pts_arr = np.array(path_pts, dtype=np.int32).reshape((-1, 1, 2))
            epsilon = approx_epsilon * cv2.arcLength(pts_arr, False) * 0.01
            approx = cv2.approxPolyDP(pts_arr, max(0.5, epsilon), False)
            pts = [(int(pt[0][0]), int(pt[0][1])) for pt in approx]
            
            curves.append(pts)
            svg_paths.append(points_to_svg_path(pts))
            
            color = colors[idx % len(colors)]
            cv2.polylines(vis_img, [np.array(pts, dtype=np.int32)], False, color, 2)
            
        return {
            "success": True,
            "curves": curves,
            "svgPaths": svg_paths,
            "count": len(curves),
            "processedImageUrl": image_to_base64(vis_img)
        }

    @staticmethod
    def detect_loops(image_bytes: bytes) -> Dict[str, Any]:
        """Extracts cycle basis loops using NetworkX cycle basis algorithms."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"success": False, "error": "Invalid image format"}

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        skeleton = get_skeleton(gray)
        G, _ = PatternDetector._build_skeleton_graph(skeleton)
        
        # Extract topological cycle basis
        cycles = nx.cycle_basis(G)
        loops: List[Dict[str, Any]] = []
        vis_img = img.copy()
        colors = [(236, 72, 153), (139, 92, 246), (59, 130, 246), (16, 185, 129), (245, 158, 11)]
        
        for idx, cycle in enumerate(cycles):
            # Gather cycle node coordinates in order
            pts = []
            for node_idx in cycle:
                node = G.nodes[node_idx]
                pts.append((int(node["x"]), int(node["y"])))
            
            # Close the loop
            if pts:
                pts.append(pts[0])
                
            svg_path = points_to_svg_path(pts)
            
            loops.append({
                "id": idx,
                "points": pts,
                "nestingLevel": 0 if idx % 2 == 0 else 1, # approximation
                "type": "Independent" if len(cycle) <= 4 else "Outer",
                "svgPath": svg_path
            })
            
            color = colors[idx % len(colors)]
            cv2.polylines(vis_img, [np.array(pts, dtype=np.int32)], True, color, 2)
            
        return {
            "success": True,
            "loops": loops,
            "count": len(loops),
            "processedImageUrl": image_to_base64(vis_img)
        }

    @staticmethod
    def detect_junctions(image_bytes: bytes, search_radius: int = 15) -> Dict[str, Any]:
        """Finds junction vertices inside the topological graph classified by degrees."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"success": False, "error": "Invalid image format"}

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        skeleton = get_skeleton(gray)
        G, _ = PatternDetector._build_skeleton_graph(skeleton)
        
        junctions: List[Dict[str, Any]] = []
        vis_img = img.copy()
        
        for idx, node_idx in enumerate(G.nodes):
            deg = G.degree(node_idx)
            if deg >= 3:
                pos = G.nodes[node_idx]["pos"]
                jx, jy = int(pos[0]), int(pos[1])
                
                if deg == 3:
                    j_type = "T-junction"
                    color = (255, 191, 0)  # Cyan-blue
                elif deg == 4:
                    j_type = "X-junction"
                    color = (0, 165, 255)  # Orange
                else:
                    j_type = "Multi-junction"
                    color = (0, 255, 255)  # Yellow
                    
                junctions.append({
                    "x": jx,
                    "y": jy,
                    "type": j_type
                })
                
                cv2.circle(vis_img, (jx, jy), 6, color, 2)
                cv2.circle(vis_img, (jx, jy), 2, color, -1)
                
        return {
            "success": True,
            "junctions": junctions,
            "count": len(junctions),
            "processedImageUrl": image_to_base64(vis_img)
        }

    @staticmethod
    def track_strokes(image_bytes: bytes) -> Dict[str, Any]:
        """Sequences lines by tracing Eulerian components or continuous DFS traversal paths."""
        nparr = np.frombuffer(image_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is None:
            return {"success": False, "error": "Invalid image format"}

        gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
        skeleton = get_skeleton(gray)
        G, _ = PatternDetector._build_skeleton_graph(skeleton)
        
        # Traverse graph components using Depth-First Search to compile human stroke order
        strokes_data: List[Dict[str, Any]] = []
        vis_img = img.copy()
        stroke_idx = 0
        
        for component in nx.connected_components(G):
            subG = G.subgraph(component)
            # Find continuous path using DFS traversal from an endpoint if available
            endpoints = [n for n in subG.nodes if subG.degree(n) == 1]
            start_node = endpoints[0] if endpoints else list(subG.nodes)[0]
            
            dfs_edges = list(nx.dfs_edges(subG, source=start_node))
            path_pts = []
            
            for u, v in dfs_edges:
                edge_data = subG.get_edge_data(u, v)
                if edge_data and "path" in edge_data:
                    path_pts.extend(edge_data["path"])
                    
            if not path_pts:
                # Fallback to single node coordinates
                for node_idx in subG.nodes:
                    node = subG.nodes[node_idx]
                    path_pts.append((int(node["x"]), int(node["y"])))
                    
            # Simplify coordinates
            pts_arr = np.array(path_pts, dtype=np.int32).reshape((-1, 1, 2))
            approx = cv2.approxPolyDP(pts_arr, 2.0, False)
            pts = [(int(pt[0][0]), int(pt[0][1])) for pt in approx]
            
            svg_path = points_to_svg_path(pts)
            strokes_data.append({
                "index": stroke_idx,
                "points": pts,
                "svgPath": svg_path
            })
            
            cv2.polylines(vis_img, [np.array(pts, dtype=np.int32)], False, (16, 185, 129), 2)
            cv2.putText(vis_img, str(stroke_idx + 1), pts[0], cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 2)
            cv2.putText(vis_img, str(stroke_idx + 1), pts[0], cv2.FONT_HERSHEY_SIMPLEX, 0.5, (16, 185, 129), 1)
            stroke_idx += 1
            
        return {
            "success": True,
            "strokes": strokes_data,
            "count": len(strokes_data),
            "processedImageUrl": image_to_base64(vis_img)
        }

    @staticmethod
    def get_statistics(curves: List[Any], loops: List[Any], junctions: List[Any], strokes: List[Any]) -> Dict[str, Any]:
        confidence = 1.0
        if len(curves) == 0:
            confidence -= 0.3
        if len(loops) == 0:
            confidence -= 0.1
        
        return {
            "success": True,
            "totalCurves": len(curves),
            "totalLoops": len(loops),
            "totalJunctions": len(junctions),
            "totalStrokes": len(strokes),
            "confidence": max(0.2, min(1.0, confidence))
        }
