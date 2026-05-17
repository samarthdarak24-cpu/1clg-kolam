"""
Visualization and Export Module for Kolam patterns
Supports multiple export formats: SVG, PNG, PDF, and interactive visualizations
"""

import io
from typing import Dict, List, Tuple, Optional
import json

import numpy as np
import matplotlib.pyplot as plt
from matplotlib.patches import Circle
from matplotlib.lines import Line2D
from matplotlib.path import Path
import matplotlib.patches as patches

try:
    import plotly.graph_objects as go
    HAS_PLOTLY = True
except ImportError:
    HAS_PLOTLY = False


def draw_kolam_matplotlib(data: Dict, figsize: Tuple[int, int] = (8, 8), 
                         show_dots: bool = True, show_grid: bool = False,
                         dot_color: str = '#333333', stroke_color: str = '#0a6cf1',
                         stroke_width: float = 2, bg_color: str = 'white') -> plt.Figure:
    """
    Draw kolam using Matplotlib with customizable options
    
    Args:
        data: Kolam data dictionary
        figsize: Figure size
        show_dots: Whether to show dots
        show_grid: Whether to show grid
        dot_color: Color for dots
        stroke_color: Color for strokes
        stroke_width: Width of strokes
        bg_color: Background color
    
    Returns:
        Matplotlib figure
    """
    fig, ax = plt.subplots(figsize=figsize, facecolor=bg_color)
    ax.set_facecolor(bg_color)
    
    dots = data.get('dots', [])
    strokes = data.get('strokes', [])
    render = data.get('render', {})
    
    # Use render settings if available
    if not stroke_color or stroke_color == '#0a6cf1':
        stroke_color = render.get('stroke_color', '#0a6cf1')
    if stroke_width == 2:
        stroke_width = render.get('stroke_width', 2)
    
    # Draw strokes
    for stroke in strokes:
        points = stroke.get('points', [])
        if len(points) < 2:
            continue
        xs = [p[0] for p in points]
        ys = [p[1] for p in points]
        ax.plot(xs, ys, color=stroke_color, linewidth=stroke_width, 
               solid_capstyle='round', solid_joinstyle='round')
    
    # Draw dots
    if show_dots and dots:
        xs = [d[0] for d in dots]
        ys = [d[1] for d in dots]
        ax.scatter(xs, ys, s=50, c=dot_color, zorder=5)
    
    # Set axis properties
    if dots:
        xs = [d[0] for d in dots]
        ys = [d[1] for d in dots]
        margin = 50
        ax.set_xlim(min(xs) - margin, max(xs) + margin)
        ax.set_ylim(min(ys) - margin, max(ys) + margin)
    
    ax.set_aspect('equal')
    ax.axis('off')
    
    if not show_grid:
        ax.grid(False)
    
    plt.tight_layout(pad=0)
    return fig


def export_to_svg(data: Dict, filepath: str, **kwargs) -> bool:
    """
    Export kolam to SVG format
    
    Args:
        data: Kolam data dictionary
        filepath: Output file path
        **kwargs: Drawing options
    
    Returns:
        True if successful
    """
    fig = draw_kolam_matplotlib(data, **kwargs)
    
    try:
        fig.savefig(filepath, format='svg', bbox_inches='tight', 
                   pad_inches=0, facecolor=kwargs.get('bg_color', 'white'))
        plt.close(fig)
        return True
    except Exception as e:
        print(f"Error exporting to SVG: {e}")
        return False


def export_to_png(data: Dict, filepath: str, dpi: int = 300, **kwargs) -> bool:
    """
    Export kolam to PNG format
    
    Args:
        data: Kolam data dictionary
        filepath: Output file path
        dpi: Resolution in dots per inch
        **kwargs: Drawing options
    
    Returns:
        True if successful
    """
    fig = draw_kolam_matplotlib(data, figsize=(12, 12), **kwargs)
    
    try:
        fig.savefig(filepath, format='png', dpi=dpi, bbox_inches='tight',
                   pad_inches=0, facecolor=kwargs.get('bg_color', 'white'))
        plt.close(fig)
        return True
    except Exception as e:
        print(f"Error exporting to PNG: {e}")
        return False


def export_to_pdf(data: Dict, filepath: str, **kwargs) -> bool:
    """
    Export kolam to PDF format
    
    Args:
        data: Kolam data dictionary
        filepath: Output file path
        **kwargs: Drawing options
    
    Returns:
        True if successful
    """
    fig = draw_kolam_matplotlib(data, **kwargs)
    
    try:
        fig.savefig(filepath, format='pdf', bbox_inches='tight',
                   pad_inches=0, facecolor=kwargs.get('bg_color', 'white'))
        plt.close(fig)
        return True
    except Exception as e:
        print(f"Error exporting to PDF: {e}")
        return False


def get_svg_string(data: Dict, **kwargs) -> str:
    """
    Get SVG string representation of kolam
    
    Args:
        data: Kolam data dictionary
        **kwargs: Drawing options
    
    Returns:
        SVG string
    """
    fig = draw_kolam_matplotlib(data, **kwargs)
    
    buf = io.BytesIO()
    fig.savefig(buf, format='svg', bbox_inches='tight', pad_inches=0)
    plt.close(fig)
    
    buf.seek(0)
    svg_string = buf.read().decode('utf-8')
    buf.close()
    
    return svg_string


def get_png_bytes(data: Dict, **kwargs) -> bytes:
    """
    Get PNG bytes of kolam
    
    Args:
        data: Kolam data dictionary
        **kwargs: Drawing options
    
    Returns:
        PNG bytes
    """
    fig = draw_kolam_matplotlib(data, figsize=(12, 12), **kwargs)
    
    buf = io.BytesIO()
    fig.savefig(buf, format='png', dpi=150, bbox_inches='tight', pad_inches=0)
    plt.close(fig)
    
    buf.seek(0)
    png_bytes = buf.read()
    buf.close()
    
    return png_bytes


def draw_interactive_plotly(data: Dict) -> Optional[go.Figure]:
    """
    Create interactive Plotly visualization
    
    Args:
        data: Kolam data dictionary
    
    Returns:
        Plotly figure or None if Plotly not available
    """
    if not HAS_PLOTLY:
        return None
    
    fig = go.Figure()
    
    dots = data.get('dots', [])
    strokes = data.get('strokes', [])
    
    # Add strokes as lines
    for i, stroke in enumerate(strokes):
        points = stroke.get('points', [])
        if len(points) < 2:
            continue
        
        xs = [p[0] for p in points] + [None]
        ys = [p[1] for p in points] + [None]
        
        fig.add_trace(go.Scatter(
            x=xs, y=ys,
            mode='lines',
            line=dict(color='#0a6cf1', width=2),
            name=f'Stroke {i+1}',
            hoverinfo='text',
            text=[f'Stroke {i+1}'] * len(points)
        ))
    
    # Add dots
    if dots:
        xs = [d[0] for d in dots]
        ys = [d[1] for d in dots]
        
        fig.add_trace(go.Scatter(
            x=xs, y=ys,
            mode='markers',
            marker=dict(size=10, color='#333333'),
            name='Dots',
            hoverinfo='text',
            text=[f'Dot {i}: ({x}, {y})' for i, (x, y) in enumerate(dots)]
        ))
    
    # Update layout
    fig.update_layout(
        xaxis=dict(
            scaleanchor='y',
            scaleratio=1,
            showgrid=False,
            zeroline=False,
            showticklabels=False
        ),
        yaxis=dict(
            showgrid=False,
            zeroline=False,
            showticklabels=False
        ),
        plot_bgcolor='white',
        paper_bgcolor='white',
        showlegend=True,
        legend=dict(
            yanchor="top",
            y=0.99,
            xanchor="left",
            x=0.01
        ),
        hovermode='closest'
    )
    
    return fig


def export_to_json(data: Dict, filepath: str, pretty: bool = True) -> bool:
    """
    Export kolam data to JSON
    
    Args:
        data: Kolam data dictionary
        filepath: Output file path
        pretty: Whether to format JSON with indentation
    
    Returns:
        True if successful
    """
    try:
        with open(filepath, 'w') as f:
            if pretty:
                json.dump(data, f, indent=2)
            else:
                json.dump(data, f)
        return True
    except Exception as e:
        print(f"Error exporting to JSON: {e}")
        return False


def get_json_string(data: Dict, pretty: bool = True) -> str:
    """
    Get JSON string representation
    
    Args:
        data: Kolam data dictionary
        pretty: Whether to format with indentation
    
    Returns:
        JSON string
    """
    if pretty:
        return json.dumps(data, indent=2)
    return json.dumps(data)

