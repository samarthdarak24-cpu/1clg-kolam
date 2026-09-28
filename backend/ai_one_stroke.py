import math
from collections import deque

class OneStrokeValidator:
    @staticmethod
    def detect_start_points(nodes, edges):
        """
        Determines the optimal starting points for drawing the Kolam.
        If it's an Eulerian path (2 odd degree nodes), those two are optimal starts.
        If it's an Eulerian circuit (0 odd nodes), any node is a valid start; we pick the one with max degree or most central.
        If it requires multiple strokes (>2 odd nodes), all odd nodes are potential starts.
        """
        if not nodes:
            return []

        n = len(nodes)
        degrees = {node["id"]: 0 for node in nodes}
        for e in edges:
            degrees[e["source"]] += 1
            degrees[e["target"]] += 1

        odd_nodes = [node for node in nodes if degrees[node["id"]] % 2 != 0]

        start_points = []
        if len(odd_nodes) == 0:
            # Circuit: any node works. Let's rank by degree and closeness centrality (if available)
            sorted_nodes = sorted(nodes, key=lambda x: (x.get("degree", degrees[x["id"]]), x.get("closenessCentrality", 0.0)), reverse=True)
            # Pick top 3 as optimal
            for idx, node in enumerate(sorted_nodes[:3]):
                start_points.append({
                    "nodeId": node["id"],
                    "x": node["x"],
                    "y": node["y"],
                    "optimalityScore": round(1.0 - (idx * 0.1), 2),
                    "reason": "Highest degree/centrality in closed circuit"
                })
        elif len(odd_nodes) == 2:
            # Path: must start at one of the odd nodes
            for node in odd_nodes:
                start_points.append({
                    "nodeId": node["id"],
                    "x": node["x"],
                    "y": node["y"],
                    "optimalityScore": 1.0,
                    "reason": "Odd degree vertex (Eulerian path start)"
                })
        else:
            # Multiple strokes required
            sorted_odd = sorted(odd_nodes, key=lambda x: (x.get("degree", degrees[x["id"]]), x.get("closenessCentrality", 0.0)), reverse=True)
            for idx, node in enumerate(sorted_odd):
                start_points.append({
                    "nodeId": node["id"],
                    "x": node["x"],
                    "y": node["y"],
                    "optimalityScore": round(max(0.2, 0.9 - (idx * 0.1)), 2),
                    "reason": "Odd degree vertex (Requires multiple strokes)"
                })

        return start_points

    @staticmethod
    def detect_end_points(nodes, edges, start_points_data):
        """
        Determines the optimal ending points.
        If Eulerian path, the end point is the OTHER odd node relative to the chosen start.
        If Eulerian circuit, the end point is the SAME as the start point.
        """
        if not nodes:
            return []

        n = len(nodes)
        degrees = {node["id"]: 0 for node in nodes}
        for e in edges:
            degrees[e["source"]] += 1
            degrees[e["target"]] += 1

        odd_nodes = [node for node in nodes if degrees[node["id"]] % 2 != 0]
        end_points = []

        if len(odd_nodes) == 0:
            # Circuit: ends exactly where it starts
            for sp in start_points_data:
                end_points.append({
                    "nodeId": sp["nodeId"],
                    "x": sp["x"],
                    "y": sp["y"],
                    "isFeasibleExit": True,
                    "reason": "Returns to start point (Eulerian Circuit)"
                })
        elif len(odd_nodes) == 2:
            # Path: ends at the other odd node
            for sp in start_points_data:
                other_node = odd_nodes[0] if odd_nodes[1]["id"] == sp["nodeId"] else odd_nodes[1]
                end_points.append({
                    "nodeId": other_node["id"],
                    "x": other_node["x"],
                    "y": other_node["y"],
                    "isFeasibleExit": True,
                    "reason": f"Paired odd degree vertex for start {sp['nodeId']}"
                })
        else:
            # Multiple strokes: any other odd node could be an end point for a given stroke
            for node in odd_nodes:
                end_points.append({
                    "nodeId": node["id"],
                    "x": node["x"],
                    "y": node["y"],
                    "isFeasibleExit": False,
                    "reason": "Sub-path exit point (Multiple strokes needed)"
                })

        # Deduplicate endpoints
        unique_ends = {ep["nodeId"]: ep for ep in end_points}
        return list(unique_ends.values())

    @staticmethod
    def validate_circuit(nodes, edges):
        """
        Validates if the graph is an Eulerian circuit, an Eulerian path, or neither.
        Uses Hierholzer's algorithm to reconstruct the path/circuit.
        """
        if not nodes:
            return {"isCircuit": False, "isPath": False, "circuitPath": []}

        n = len(nodes)
        # Create mapping from node id to 0-indexed contiguous index for adjacency list
        node_id_to_idx = {node["id"]: i for i, node in enumerate(nodes)}
        idx_to_node_id = {i: node["id"] for i, node in enumerate(nodes)}
        
        adj = {i: [] for i in range(n)}
        degrees = [0] * n
        for e in edges:
            u_idx = node_id_to_idx.get(e["source"])
            v_idx = node_id_to_idx.get(e["target"])
            if u_idx is not None and v_idx is not None:
                adj[u_idx].append(v_idx)
                adj[v_idx].append(u_idx)
                degrees[u_idx] += 1
                degrees[v_idx] += 1

        active_vertices = [i for i in range(n) if degrees[i] > 0]
        if not active_vertices:
            return {"isCircuit": False, "isPath": False, "circuitPath": []}

        # Check connectivity
        visited = [False] * n
        queue = deque([active_vertices[0]])
        visited[active_vertices[0]] = True
        
        while queue:
            curr = queue.popleft()
            for neighbor in adj[curr]:
                if not visited[neighbor]:
                    visited[neighbor] = True
                    queue.append(neighbor)

        is_connected = all(visited[v] for v in active_vertices)
        if not is_connected:
            return {"isCircuit": False, "isPath": False, "circuitPath": []}

        odd_count = sum(1 for d in degrees if d % 2 != 0)
        
        is_circuit = odd_count == 0
        is_path = odd_count == 2 or odd_count == 0

        # Hierholzer's Algorithm
        path_sequence = []
        if is_path:
            adj_copy = {i: list(adj[i]) for i in range(n)}
            start_vertex = active_vertices[0]
            if odd_count == 2:
                for i in range(n):
                    if degrees[i] % 2 != 0:
                        start_vertex = i
                        break
            
            stack = [start_vertex]
            while stack:
                curr = stack[-1]
                if adj_copy[curr]:
                    next_v = adj_copy[curr].pop()
                    adj_copy[next_v].remove(curr)
                    stack.append(next_v)
                else:
                    path_sequence.append(stack.pop())
            
            path_sequence.reverse()

        # Convert back to node IDs
        circuit_path = [idx_to_node_id[idx] for idx in path_sequence]

        return {
            "isCircuit": is_circuit,
            "isPath": is_path,
            "circuitPath": circuit_path
        }

    @staticmethod
    def compute_stroke_score(nodes, edges, euler_data):
        """
        Computes the 'One Stroke' feasibility score.
        100 = Perfect Eulerian Circuit
        90  = Eulerian Path (1 stroke, but different start/end)
        Score decreases based on how many strokes (pen lifts) are required.
        """
        if not nodes:
            return {"score": 0, "metrics": {"requiredStrokes": 0, "efficiency": 0.0}}

        degrees = {node["id"]: 0 for node in nodes}
        for e in edges:
            degrees[e["source"]] += 1
            degrees[e["target"]] += 1

        odd_count = sum(1 for v in degrees.values() if v % 2 != 0)
        
        if odd_count == 0:
            required_strokes = 1
            score = 100
            efficiency = 1.0
        elif odd_count == 2:
            required_strokes = 1
            score = 90
            efficiency = 0.95
        else:
            required_strokes = math.ceil(odd_count / 2)
            score = max(0, 90 - ((required_strokes - 1) * 15))
            efficiency = max(0.1, 1.0 - ((required_strokes - 1) * 0.1))

        # Check connectivity penalty
        is_connected = True
        # In a real app, disconnected components add to required_strokes, but we'll assume the component check was handled or approximated
        if euler_data and not euler_data.get("isPath") and odd_count <= 2:
             # Disconnected graph with few odds means multiple components
             score = max(0, score - 30)
             efficiency = max(0.1, efficiency - 0.3)
             required_strokes = max(required_strokes, 2)

        return {
            "score": round(score),
            "metrics": {
                "requiredStrokes": required_strokes,
                "efficiency": round(efficiency, 2),
                "oddNodesCount": odd_count
            }
        }
