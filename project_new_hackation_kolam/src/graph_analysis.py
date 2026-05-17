"""
Graph Analysis Module for Kolam patterns
Uses NetworkX for graph construction and analysis
"""

from typing import Dict, List, Tuple, Optional
import numpy as np

try:
    import networkx as nx
    HAS_NETWORKX = True
except ImportError:
    HAS_NETWORKX = False


def dots_to_graph(dots: List[Tuple[int, int]], strokes: List[Dict]) -> 'nx.Graph':
    """
    Convert dots and strokes to a graph representation
    
    Args:
        dots: List of (x, y) dot coordinates
        strokes: List of stroke dictionaries with 'points' key
    
    Returns:
        NetworkX graph
    """
    if not HAS_NETWORKX:
        return None
        
    G = nx.Graph()
    
    # Add dot nodes
    for i, (x, y) in enumerate(dots):
        G.add_node(i, pos=(x, y), type='dot')
    
    # Add edges from strokes
    for stroke_idx, stroke in enumerate(strokes):
        points = stroke.get('points', [])
        for i in range(len(points) - 1):
            p1 = points[i]
            p2 = points[i + 1]
            
            # Find nearest dots to these points
            n1 = find_nearest_dot(p1, dots)
            n2 = find_nearest_dot(p2, dots)
            
            if n1 is not None and n2 is not None and n1 != n2:
                G.add_edge(n1, n2, stroke_idx=stroke_idx)
    
    return G


def find_nearest_dot(point: Tuple[int, int], dots: List[Tuple[int, int]], 
                     max_dist: float = 20) -> Optional[int]:
    """Find the nearest dot to a point"""
    if not dots:
        return None
    
    min_dist = float('inf')
    nearest = None
    
    for i, (x, y) in enumerate(dots):
        dist = np.hypot(point[0] - x, point[1] - y)
        if dist < min_dist and dist < max_dist:
            min_dist = dist
            nearest = i
    
    return nearest


def check_eulerian_path(graph: 'nx.Graph') -> Dict:
    """
    Check if the graph has an Eulerian path
    
    Args:
        graph: NetworkX graph
    
    Returns:
        Dictionary with analysis results
    """
    if not HAS_NETWORKX:
        return {'error': 'NetworkX not available'}
    
    result = {
        'has_eulerian_path': False,
        'has_eulerian_cycle': False,
        'is_connected': False,
        'odd_degree_vertices': [],
        'message': ''
    }
    
    # Check if graph is connected
    result['is_connected'] = nx.is_connected(graph)
    
    if not result['is_connected']:
        result['message'] = 'Graph is not connected - no Eulerian path possible'
        return result
    
    # Count vertices with odd degree
    odd_vertices = [v for v in graph.nodes() if graph.degree(v) % 2 == 1]
    result['odd_degree_vertices'] = odd_vertices
    
    # Eulerian path exists if 0 or 2 vertices have odd degree
    if len(odd_vertices) == 0:
        result['has_eulerian_cycle'] = True
        result['has_eulerian_path'] = True
        result['message'] = 'Graph has an Eulerian cycle (closed path)'
    elif len(odd_vertices) == 2:
        result['has_eulerian_path'] = True
        result['message'] = f'Graph has an Eulerian path from vertex {odd_vertices[0]} to {odd_vertices[1]}'
    else:
        result['message'] = f'Graph has {len(odd_vertices)} vertices with odd degree - no Eulerian path'
    
    return result


def analyze_symmetry(dots: List[Tuple[int, int]], strokes: List[Dict]) -> Dict:
    """
    Analyze symmetry in the Kolam pattern
    
    Args:
        dots: List of (x, y) dot coordinates
        strokes: List of stroke dictionaries
    
    Returns:
        Dictionary with symmetry analysis
    """
    result = {
        'has_vertical_symmetry': False,
        'has_horizontal_symmetry': False,
        'has_rotational_symmetry': False,
        'symmetry_order': 0,
        'axes': []
    }
    
    if not dots:
        return result
    
    # Calculate center of dots
    xs = [d[0] for d in dots]
    ys = [d[1] for d in dots]
    center_x = np.mean(xs)
    center_y = np.mean(xs)
    
    # Check vertical symmetry (reflection across Y-axis)
    reflected_x = [2 * center_x - x for x in xs]
    vertical_sym = all(
        any(np.hypot(rx - x, center_y - y) < 10 for x, y in zip(xs, ys))
        for rx in reflected_x
    )
    result['has_vertical_symmetry'] = vertical_sym
    if vertical_sym:
        result['axes'].append('vertical')
    
    # Check horizontal symmetry (reflection across X-axis)
    reflected_y = [2 * center_y - y for y in ys]
    horizontal_sym = all(
        any(np.hypot(center_x - x, ry - y) < 10 for x, y in zip(xs, ys))
        for ry in reflected_y
    )
    result['has_horizontal_symmetry'] = horizontal_sym
    if horizontal_sym:
        result['axes'].append('horizontal')
    
    # Check rotational symmetry
    # (simplified check - would need more sophisticated analysis for full implementation)
    if vertical_sym and horizontal_sym:
        result['has_rotational_symmetry'] = True
        result['symmetry_order'] = 4
    elif vertical_sym or horizontal_sym:
        result['symmetry_order'] = 2
    
    return result


def get_graph_statistics(graph: 'nx.Graph') -> Dict:
    """
    Get statistics about the graph
    
    Args:
        graph: NetworkX graph
    
    Returns:
        Dictionary with graph statistics
    """
    if not HAS_NETWORKX:
        return {'error': 'NetworkX not available'}
    
    return {
        'num_nodes': graph.number_of_nodes(),
        'num_edges': graph.number_of_edges(),
        'is_connected': nx.is_connected(graph),
        'is_bipartite': nx.is_bipartite(graph) if graph.number_of_nodes() > 0 else False,
        'density': nx.density(graph),
        'degree_sequence': sorted([d for n, d in graph.degree()], reverse=True),
        'average_degree': sum(d for n, d in graph.degree()) / graph.number_of_nodes() if graph.number_of_nodes() > 0 else 0,
    }


def find_shortest_path(graph: 'nx.Graph', source: int, target: int) -> List[int]:
    """
    Find shortest path between two dots
    
    Args:
        graph: NetworkX graph
        source: Source node index
        target: Target node index
    
    Returns:
        List of node indices forming the path
    """
    if not HAS_NETWORKX:
        return []
    
    try:
        return nx.shortest_path(graph, source, target)
    except (nx.NetworkXNoPath, nx.NodeNotFound):
        return []


def find_all_cycles(graph: 'nx.Graph', max_length: int = 20) -> List[List[int]]:
    """
    Find all cycles in the graph
    
    Args:
        graph: NetworkX graph
        max_length: Maximum cycle length to consider
    
    Returns:
        List of cycles (each cycle is a list of node indices)
    """
    if not HAS_NETWORKX:
        return []
    
    cycles = []
    try:
        for cycle in nx.simple_cycles(graph):
            if len(cycle) <= max_length:
                cycles.append(cycle)
    except:
        pass
    
    return cycles

