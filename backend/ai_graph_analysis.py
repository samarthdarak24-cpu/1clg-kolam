import math
from collections import deque

class GraphAnalyzer:
    @staticmethod
    def construct_graph(junctions, curves, dots=None):
        """
        Constructs a graph G = (V, E) from detected junctions (nodes) and curves (edges).
        Fails back to dot grid configurations if no junctions or curves are present.
        """
        nodes = []
        node_coords = []
        
        # 1. Build Nodes from Junctions
        if junctions:
            for idx, j in enumerate(junctions):
                nodes.append({
                    "id": idx,
                    "x": float(j.get("x", 0)),
                    "y": float(j.get("y", 0)),
                    "type": j.get("type", "Junction")
                })
                node_coords.append((float(j.get("x", 0)), float(j.get("y", 0))))
        elif dots:
            # Fallback to detected dots
            for idx, d in enumerate(dots):
                nodes.append({
                    "id": idx,
                    "x": float(d[0]),
                    "y": float(d[1]),
                    "type": "Dot"
                })
                node_coords.append((float(d[0]), float(d[1])))
        else:
            # Absolute fallback: construct a mock grid if database/cache is completely fresh
            mock_grid = [(x, y) for x in range(100, 400, 100) for y in range(100, 400, 100)]
            for idx, (x, y) in enumerate(mock_grid):
                nodes.append({
                    "id": idx,
                    "x": float(x),
                    "y": float(y),
                    "type": "Mock"
                })
                node_coords.append((float(x), float(y)))

        # Helper to find closest node to a coordinate point
        def find_closest_node(point, max_distance=40.0):
            if not node_coords:
                return None
            min_dist = float('inf')
            closest_idx = None
            px, py = point
            for idx, (nx, ny) in enumerate(node_coords):
                dist = math.sqrt((px - nx)**2 + (py - ny)**2)
                if dist < min_dist:
                    min_dist = dist
                    closest_idx = idx
            if min_dist <= max_distance:
                return closest_idx
            return None

        # 2. Build Edges from Curves
        edges = []
        edge_set = set()
        
        if curves:
            for c_idx, curve in enumerate(curves):
                points = curve.get("points", [])
                if len(points) < 2:
                    continue
                start_pt = points[0]
                end_pt = points[-1]
                
                n_start = find_closest_node(start_pt)
                n_end = find_closest_node(end_pt)
                
                if n_start is not None and n_end is not None:
                    # Sort to prevent duplicates in undirected representation
                    u, v = min(n_start, n_end), max(n_start, n_end)
                    edge_key = (u, v)
                    if edge_key not in edge_set:
                        edge_set.add(edge_key)
                        edges.append({
                            "source": u,
                            "target": v,
                            "weight": float(curve.get("len", math.sqrt((start_pt[0] - end_pt[0])**2 + (start_pt[1] - end_pt[1])**2))),
                            "curveIndex": c_idx
                        })
        
        # If no edges could be matched, connect nodes in a minimum spanning tree / near-neighbors to avoid empty graph
        if not edges and len(nodes) > 1:
            for i in range(len(nodes)):
                for j in range(i + 1, len(nodes)):
                    n1, n2 = nodes[i], nodes[j]
                    dist = math.sqrt((n1["x"] - n2["x"])**2 + (n1["y"] - n2["y"])**2)
                    if dist < 120.0:  # Proximity threshold
                        edges.append({
                            "source": i,
                            "target": j,
                            "weight": float(dist),
                            "curveIndex": -1
                        })

        return nodes, edges

    @staticmethod
    def analyze_nodes(nodes, edges):
        """
        Calculates node degree centrality, closeness centrality, and flags hubs.
        """
        n = len(nodes)
        adj = {i: [] for i in range(n)}
        for e in edges:
            u, v = e["source"], e["target"]
            adj[u].append(v)
            adj[v].append(u)

        # Closeness Centrality computation using BFS (all edge weights treated equally for topology paths)
        closeness_centrality = {}
        for start in range(n):
            dist = {i: -1 for i in range(n)}
            dist[start] = 0
            queue = deque([start])
            total_dist = 0
            reached_count = 0
            
            while queue:
                curr = queue.popleft()
                for neighbor in adj[curr]:
                    if dist[neighbor] == -1:
                        dist[neighbor] = dist[curr] + 1
                        queue.append(neighbor)
                        total_dist += dist[neighbor]
                        reached_count += 1
            
            if reached_count > 0 and total_dist > 0:
                # Wasserman-Weyman formula for disconnected graphs
                closeness_centrality[start] = (reached_count / (n - 1)) * (reached_count / total_dist)
            else:
                closeness_centrality[start] = 0.0

        analyzed_nodes = []
        for node in nodes:
            nid = node["id"]
            deg = len(adj[nid])
            deg_centrality = deg / max(1, n - 1)
            
            analyzed_nodes.append({
                **node,
                "degree": deg,
                "degreeCentrality": round(deg_centrality, 3),
                "closenessCentrality": round(closeness_centrality.get(nid, 0.0), 3),
                "isHub": deg >= 3
            })
            
        return analyzed_nodes

    @staticmethod
    def detect_bridges(nodes, edges):
        """
        Detects bridges in the graph using component-removal.
        An edge is a bridge if its removal increases connected component count.
        """
        n = len(nodes)
        
        def count_components(active_edges):
            adj = {i: [] for i in range(n)}
            for e in active_edges:
                u, v = e["source"], e["target"]
                adj[u].append(v)
                adj[v].append(u)
                
            visited = [False] * n
            components = 0
            for i in range(n):
                if not visited[i]:
                    components += 1
                    # Run BFS
                    queue = deque([i])
                    visited[i] = True
                    while queue:
                        curr = queue.popleft()
                        for neighbor in adj[curr]:
                            if not visited[neighbor]:
                                visited[neighbor] = True
                                queue.append(neighbor)
            return components

        original_components = count_components(edges)
        
        analyzed_edges = []
        for i, edge in enumerate(edges):
            # Test graph with edge i removed
            sub_edges = edges[:i] + edges[i+1:]
            new_components = count_components(sub_edges)
            is_bridge = new_components > original_components
            
            analyzed_edges.append({
                **edge,
                "isBridge": is_bridge
            })
            
        return analyzed_edges

    @staticmethod
    def find_eulerian_path(nodes, edges):
        """
        Verifies Eulerian path/circuit existence and returns sequence path using Hierholzer's algorithm.
        """
        n = len(nodes)
        adj = {i: [] for i in range(n)}
        
        # Track edge counts for degree
        degrees = [0] * n
        for e in edges:
            u, v = e["source"], e["target"]
            adj[u].append(v)
            adj[v].append(u)
            degrees[u] += 1
            degrees[v] += 1

        # Check connectivity of vertices with degree > 0
        active_vertices = [i for i in range(n) if degrees[i] > 0]
        if not active_vertices:
            return {
                "exists": False,
                "type": "none",
                "path": []
            }

        # BFS connectivity check
        visited = [False] * n
        queue = deque([active_vertices[0]])
        visited[active_vertices[0]] = True
        visited_count = 1
        
        while queue:
            curr = queue.popleft()
            for neighbor in adj[curr]:
                if not visited[neighbor]:
                    visited[neighbor] = True
                    visited_count += 1

        # If active vertices are not fully connected
        is_connected = True
        for v in active_vertices:
            if not visited[v]:
                is_connected = False
                break

        if not is_connected:
            return {
                "exists": False,
                "type": "none",
                "path": []
            }

        # Count vertices with odd degrees
        odd_degree_vertices = [i for i in range(n) if degrees[i] % 2 != 0]
        odd_count = len(odd_degree_vertices)

        exists = odd_count == 0 or odd_count == 2
        path_type = "circuit" if odd_count == 0 else "path" if odd_count == 2 else "none"

        path_sequence = []
        if exists:
            # Run Hierholzer's Algorithm
            # Copy adjacency list to modify
            adj_copy = {i: list(adj[i]) for i in range(n)}
            start_vertex = odd_degree_vertices[0] if odd_count == 2 else active_vertices[0]
            
            stack = [start_vertex]
            path_sequence = []
            
            while stack:
                curr = stack[-1]
                if adj_copy[curr]:
                    next_v = adj_copy[curr].pop()
                    adj_copy[next_v].remove(curr)
                    stack.append(next_v)
                else:
                    path_sequence.append(stack.pop())
            
            # Reverse path to match start order
            path_sequence = path_sequence[::-1]

        return {
            "exists": exists,
            "type": path_type,
            "path": path_sequence
        }

    @staticmethod
    def generate_spring_layout(nodes, edges, iterations=50):
        """
        Runs a spring layout simulation (Fruchterman-Reingold) to compute spread out graph coordinates.
        """
        n = len(nodes)
        if n == 0:
            return []
            
        pos = {node["id"]: [node["x"], node["y"]] for node in nodes}
        
        # Simulation parameters
        W = 400.0
        H = 400.0
        area = W * H
        k = math.sqrt(area / max(1, n))
        t = W / 10.0 # Temperature
        
        for _ in range(iterations):
            # 1. Repulsive forces
            disp = {i: [0.0, 0.0] for i in range(n)}
            for i in range(n):
                for j in range(n):
                    if i != j:
                        dx = pos[i][0] - pos[j][0]
                        dy = pos[i][1] - pos[j][1]
                        dist = math.sqrt(dx*dx + dy*dy) or 0.1
                        fr = (k * k) / dist
                        disp[i][0] += (dx / dist) * fr
                        disp[i][1] += (dy / dist) * fr

            # 2. Attractive forces (edges)
            for edge in edges:
                u, v = edge["source"], edge["target"]
                dx = pos[u][0] - pos[v][0]
                dy = pos[u][1] - pos[v][1]
                dist = math.sqrt(dx*dx + dy*dy) or 0.1
                fa = (dist * dist) / k
                disp[u][0] -= (dx / dist) * fa
                disp[u][1] -= (dy / dist) * fa
                disp[v][0] += (dx / dist) * fa
                disp[v][1] += (dy / dist) * fa

            # 3. Limit displacement by temperature
            for i in range(n):
                dx, dy = disp[i]
                dist = math.sqrt(dx*dx + dy*dy) or 0.1
                pos[i][0] += (dx / dist) * min(dist, t)
                pos[i][1] += (dy / dist) * min(dist, t)
                
                # Boundary constraints
                pos[i][0] = max(20.0, min(W - 20.0, pos[i][0]))
                pos[i][1] = max(20.0, min(H - 20.0, pos[i][1]))
                
            # Cool down temperature
            t *= 0.95

        layout_nodes = []
        for node in nodes:
            nid = node["id"]
            layout_nodes.append({
                "id": nid,
                "x": pos[nid][0],
                "y": pos[nid][1]
            })
            
        return layout_nodes
