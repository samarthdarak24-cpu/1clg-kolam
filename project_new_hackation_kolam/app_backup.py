"""
🎨 Kolam Analysis & Generation Platform - Professional Edition
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
A comprehensive AI-powered platform for analyzing, generating, and exploring
traditional Kolam patterns with modern computational techniques.

Features:
• Advanced Image Analysis & Feature Extraction
• AI-Powered Pattern Generation
• Graph Theory & Symmetry Analysis
• L-System Fractal Generator
• Pattern Morphing & Interpolation
• Batch Processing & Export
• Interactive Tutorials & Statistics
• Professional Export Formats (PNG, SVG, MP4, JSON)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""

from typing import List, Dict, Any
import io, json, os, tempfile, math, base64
from datetime import datetime
from pathlib import Path

import numpy as np
import streamlit as st
import pandas as pd
import cv2
from PIL import Image

# Core modules
from src.extractor import extract_kolam_features
from src.image_processor import (
    EdgeDetectionMethod, SkeletonMethod, DotDetectionMethod,
    load_image, detect_edges, skeletonize_image, preprocess_image,
    detect_dots, detect_lines,
)
from src.graph_analysis import (
    dots_to_graph, check_eulerian_path, analyze_symmetry,
    get_graph_statistics, find_shortest_path,
)
from src.visualization import (
    draw_kolam_matplotlib, get_svg_string, get_png_bytes,
    export_to_json, get_json_string, draw_interactive_plotly,
)
from src.generator_v2 import generate_kolam as generate_kolam_v2

# New features module
from src.features import (
    GALLERY_TEMPLATES, COLOR_THEMES,
    compute_complexity, compute_statistics,
    generate_lsystem_kolam, LSYSTEM_PRESETS,
    morph_patterns, build_batch_zip,
    get_tutorial_steps, generate_random_batch,
)

# ─────────────────────────────────────────────────────────────────────────────
# VIDEO HELPER
# ─────────────────────────────────────────────────────────────────────────────

def create_video_animation(features: dict, fps: int = 15, duration_sec: int = 10,
                           stroke_color: str = "#0a6cf1", stroke_width: int = 2) -> bytes:
    """Create MP4 video animation of kolam drawing."""
    strokes = features.get("strokes", [])
    dots    = features.get("dots", [])
    render  = features.get("render", {})
    color   = stroke_color or render.get("stroke_color", "#0a6cf1")
    width   = stroke_width or render.get("stroke_width", 2)
    if not strokes:
        return None

    if dots:
        xs = [d[0] for d in dots]; ys = [d[1] for d in dots]
    else:
        all_pts = [p for s in strokes for p in s.get("points", [])]
        if all_pts:
            xs = [p[0] for p in all_pts]; ys = [p[1] for p in all_pts]
        else:
            xs = [0, 500]; ys = [0, 500]

    min_x, min_y = min(xs) - 50, min(ys) - 50
    max_x, max_y = max(xs) + 50, max(ys) + 50
    W = max(int(max_x - min_x), 200)
    H = max(int(max_y - min_y), 200)

    fourcc = cv2.VideoWriter_fourcc(*"mp4v")
    with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as tmp:
        tmp_path = tmp.name
    video = cv2.VideoWriter(tmp_path, fourcc, fps, (W, H))

    hex_c = color.lstrip("#")
    bgr   = tuple(int(hex_c[i:i+2], 16) for i in (4, 2, 0))

    total_frames      = fps * duration_sec
    frames_per_stroke = max(1, total_frames // max(1, len(strokes)))
    frame = np.ones((H, W, 3), dtype=np.uint8) * 255

    for si, stroke in enumerate(strokes):
        pts = stroke.get("points", [])
        if len(pts) < 2:
            continue
        for fi in range(frames_per_stroke):
            n = max(2, int((fi + 1) * len(pts) / frames_per_stroke))
            frame = np.ones((H, W, 3), dtype=np.uint8) * 255
            for (dx, dy) in dots:
                px, py = int(dx - min_x), int(dy - min_y)
                if 0 <= px < W and 0 <= py < H:
                    cv2.circle(frame, (px, py), 4, (50, 50, 50), -1)
            for pi in range(si):
                pp = strokes[pi].get("points", [])
                if len(pp) >= 2:
                    arr = np.array([[int(p[0]-min_x), int(p[1]-min_y)] for p in pp], np.int32)
                    cv2.polylines(frame, [arr.reshape(-1,1,2)], False, bgr, width)
            cur = pts[:n]
            if len(cur) >= 2:
                arr = np.array([[int(p[0]-min_x), int(p[1]-min_y)] for p in cur], np.int32)
                cv2.polylines(frame, [arr.reshape(-1,1,2)], False, bgr, width)
            video.write(frame)

    for _ in range(fps // 2):
        video.write(frame)
    video.release()

    with open(tmp_path, "rb") as f:
        data = f.read()
    os.unlink(tmp_path)
    return data


# ═════════════════════════════════════════════════════════════════════════════
# PAGE CONFIGURATION & PROFESSIONAL STYLING
# ═════════════════════════════════════════════════════════════════════════════

st.set_page_config(
    page_title="Kolam AI Platform - Professional Edition",
    page_icon="🎨",
    layout="wide",
    initial_sidebar_state="expanded",
    menu_items={
        'Get Help': 'https://github.com/yourusername/kolam-platform',
        'Report a bug': "https://github.com/yourusername/kolam-platform/issues",
        'About': "# Kolam AI Platform\nProfessional pattern analysis and generation system"
    }
)

# ═════════════════════════════════════════════════════════════════════════════
# PROFESSIONAL CUSTOM CSS STYLING
# ═════════════════════════════════════════════════════════════════════════════

st.markdown("""
<style>
    /* Import Premium Fonts */
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Outfit:wght@400;500;600;700;800&family=JetBrains+Mono:wght@400;500&display=swap');
    
    /* Root Variables for Consistency */
    :root {
        --primary: #6366f1;
        --primary-dark: #4f46e5;
        --primary-light: #818cf8;
        --bg-main: #0f172a;
        --bg-card: rgba(30, 41, 59, 0.7);
        --text-main: #f1f5f9;
        --text-muted: #94a3b8;
        --glass-border: rgba(255, 255, 255, 0.1);
        --radius: 16px;
    }

    /* Global Styling */
    html, body, [class*="css"] {
        font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
        color: var(--text-main);
    }
    
    h1, h2, h3, h4, h5, h6 {
        font-family: 'Outfit', sans-serif !important;
        font-weight: 700 !important;
        letter-spacing: -0.02em !important;
    }

    /* Hero Section */
    .hero-container {
        background: radial-gradient(circle at top left, rgba(99, 102, 241, 0.15), transparent),
                    radial-gradient(circle at bottom right, rgba(168, 85, 247, 0.1), transparent);
        padding: 4rem 2rem;
        border-radius: var(--radius);
        margin-bottom: 3rem;
        border: 1px solid var(--glass-border);
        backdrop-filter: blur(10px);
        text-align: center;
        position: relative;
        overflow: hidden;
    }

    .hero-container::before {
        content: '';
        position: absolute;
        top: 0; left: 0; right: 0; height: 1px;
        background: linear-gradient(90deg, transparent, var(--primary-light), transparent);
    }

    .hero-title {
        font-size: 4rem;
        background: linear-gradient(135deg, #fff 0%, #94a3b8 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
        margin-bottom: 1rem;
        font-weight: 800;
    }

    .hero-subtitle {
        font-size: 1.25rem;
        color: var(--text-muted);
        max-width: 700px;
        margin: 0 auto 2rem auto;
    }

    /* Premium Cards */
    .glass-card {
        background: var(--bg-card);
        backdrop-filter: blur(12px);
        border: 1px solid var(--glass-border);
        border-radius: var(--radius);
        padding: 2rem;
        transition: all 0.4s cubic-bezier(0.4, 0, 0.2, 1);
        height: 100%;
    }

    .glass-card:hover {
        transform: translateY(-8px);
        border-color: rgba(99, 102, 241, 0.4);
        box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
    }

    .card-icon {
        font-size: 2.5rem;
        margin-bottom: 1.5rem;
        display: inline-block;
        background: linear-gradient(135deg, var(--primary) 0%, #a855f7 100%);
        -webkit-background-clip: text;
        -webkit-text-fill-color: transparent;
    }

    /* Metric Styling */
    [data-testid="stMetric"] {
        background: rgba(255, 255, 255, 0.03);
        border: 1px solid var(--glass-border);
        padding: 1rem;
        border-radius: 12px;
        text-align: center;
    }

    [data-testid="stMetricValue"] {
        color: var(--primary-light) !important;
        font-family: 'Outfit', sans-serif !important;
        font-weight: 700 !important;
    }

    /* Button Styling */
    .stButton > button {
        background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%) !important;
        color: white !important;
        border: none !important;
        border-radius: 10px !important;
        padding: 0.6rem 1.5rem !important;
        font-weight: 600 !important;
        transition: all 0.3s ease !important;
        text-transform: uppercase;
        letter-spacing: 0.05em;
        font-size: 0.85rem !important;
    }

    .stButton > button:hover {
        transform: scale(1.02);
        box-shadow: 0 0 20px rgba(99, 102, 241, 0.4) !important;
    }

    /* Tabs Styling */
    .stTabs [data-baseweb="tab-list"] {
        gap: 12px;
        background-color: transparent !important;
        padding: 1rem 0;
    }

    .stTabs [data-baseweb="tab"] {
        height: 44px;
        background-color: rgba(255, 255, 255, 0.03) !important;
        border: 1px solid var(--glass-border) !important;
        border-radius: 10px !important;
        padding: 0 20px !important;
        font-weight: 500 !important;
        color: var(--text-muted) !important;
        transition: all 0.3s ease !important;
    }

    .stTabs [aria-selected="true"] {
        background: var(--primary) !important;
        color: white !important;
        border-color: var(--primary) !important;
    }

    /* Sidebar Styling */
    }
    
    /* Selectbox */
    .stSelectbox > div > div {
        border-radius: 8px;
        border: 2px solid #e0e0e0;
        transition: all 0.3s ease;
    }
    
    .stSelectbox > div > div:focus-within {
        border-color: #667eea;
        box-shadow: 0 0 0 3px rgba(102, 126, 234, 0.1);
    }
    
    /* Slider */
    .stSlider > div > div > div {
        background: linear-gradient(90deg, #667eea 0%, #764ba2 100%);
    }
    
    /* Footer */
    .footer {
        text-align: center;
        padding: 2rem;
        margin-top: 3rem;
        border-top: 2px solid #e0e0e0;
        color: #666;
    }
    
    /* Animation */
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    .animate-fade-in {
        animation: fadeIn 0.6s ease-out;
    }
    
    /* Responsive Design */
    @media (max-width: 768px) {
        .main-header h1 {
            font-size: 1.8rem;
        }
        .main-header p {
            font-size: 0.9rem;
        }
    }
</style>
""", unsafe_allow_html=True)

# ═════════════════════════════════════════════════════════════════════════════
# PROFESSIONAL HEADER WITH BRANDING
# ═════════════════════════════════════════════════════════════════════════════

st.markdown("""
<div class="hero-container animate-slide-up">
    <div class="card-icon floating">🎨</div>
    <h1 class="hero-title">Kolam AI Platform</h1>
    <p class="hero-subtitle">
        The ultimate professional platform for analyzing, generating, and exploring traditional Kolam patterns 
        powered by state-of-the-art Computer Vision and AI.
    </p>
    <div style="display: flex; justify-content: center; gap: 1rem; margin-top: 1rem;">
        <span style="background: rgba(99, 102, 241, 0.1); padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(99, 102, 241, 0.2);">✨ Advanced Analysis</span>
        <span style="background: rgba(168, 85, 247, 0.1); padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(168, 85, 247, 0.2);">🌀 AI Generation</span>
        <span style="background: rgba(34, 197, 94, 0.1); padding: 0.4rem 1rem; border-radius: 20px; font-size: 0.8rem; border: 1px solid rgba(34, 197, 94, 0.2);">📊 Graph Theory</span>
    </div>
</div>
""", unsafe_allow_html=True)

# ═════════════════════════════════════════════════════════════════════════════
# SIDEBAR - PROFESSIONAL NAVIGATION & INFO
# ═════════════════════════════════════════════════════════════════════════════

with st.sidebar:
    st.markdown("### 🎯 Quick Navigation")
    st.markdown("---")
    
    # Feature Overview
    st.markdown("#### 📊 Core Features")
    st.markdown("""
    - 🔍 **Image Analysis** - Extract & analyze patterns
    - ✨ **AI Generation** - Create custom designs
    - 🔬 **Graph Analysis** - Mathematical insights
    - 🖼️ **Gallery** - Pre-built templates
    - 🌿 **L-Systems** - Fractal patterns
    - 🔀 **Morphing** - Blend patterns
    - 📦 **Batch Export** - Mass processing
    - 📖 **Tutorials** - Learn the platform
    - 📈 **Statistics** - Analytics dashboard
    - 🎲 **Explorer** - Random discovery
    """)
    
    st.markdown("---")
    
    # Statistics
    if 'session_stats' not in st.session_state:
        st.session_state.session_stats = {
            'patterns_generated': 0,
            'images_analyzed': 0,
            'exports_created': 0
        }
    
    st.markdown("#### 📊 Session Statistics")
    col1, col2 = st.columns(2)
    with col1:
        st.metric("Generated", st.session_state.session_stats['patterns_generated'])
        st.metric("Analyzed", st.session_state.session_stats['images_analyzed'])
    with col2:
        st.metric("Exported", st.session_state.session_stats['exports_created'])
    
    st.markdown("---")
    
    # System Info
    st.markdown("#### ℹ️ System Info")
    st.markdown(f"""
    - **Version:** 2.0 Professional
    - **Status:** 🟢 Online
    - **Session:** {datetime.now().strftime('%H:%M:%S')}
    """)
    
    st.markdown("---")
    
    # Quick Actions
    st.markdown("#### ⚡ Quick Actions")
    if st.button("🔄 Reset Session", use_container_width=True):
        for key in list(st.session_state.keys()):
            del st.session_state[key]
        st.rerun()
    
    if st.button("📥 Download Sample", use_container_width=True):
        st.info("Sample patterns available in Gallery tab")
    
    st.markdown("---")
    st.markdown("##### 💡 Pro Tip")
    st.info("Start with the Tutorial tab to learn all features!")
    
    st.markdown("---")
    st.markdown("""
    <div style='text-align: center; color: #666; font-size: 0.8rem;'>
        <p>© 2026 Kolam AI Platform</p>
        <p>Professional Edition</p>
    </div>
    """, unsafe_allow_html=True)

# ═════════════════════════════════════════════════════════════════════════════
# PROFESSIONAL WELCOME SECTION
# ═════════════════════════════════════════════════════════════════════════════

# Welcome message with feature highlights
col1, col2, col3, col4 = st.columns(4)

with col1:
    st.markdown("""
    <div class="feature-card">
        <h3 style='text-align: center; color: #667eea;'>🔍</h3>
        <h4 style='text-align: center;'>Analyze</h4>
        <p style='text-align: center; font-size: 0.9rem;'>Extract features from images with AI-powered analysis</p>
    </div>
    """, unsafe_allow_html=True)

with col2:
    st.markdown("""
    <div class="feature-card">
        <h3 style='text-align: center; color: #667eea;'>✨</h3>
        <h4 style='text-align: center;'>Generate</h4>
        <p style='text-align: center; font-size: 0.9rem;'>Create stunning patterns with customizable parameters</p>
    </div>
    """, unsafe_allow_html=True)

with col3:
    st.markdown("""
    <div class="feature-card">
        <h3 style='text-align: center; color: #667eea;'>🔬</h3>
        <h4 style='text-align: center;'>Analyze</h4>
        <p style='text-align: center; font-size: 0.9rem;'>Deep mathematical and graph theory insights</p>
    </div>
    """, unsafe_allow_html=True)

with col4:
    st.markdown("""
    <div class="feature-card">
        <h3 style='text-align: center; color: #667eea;'>📦</h3>
        <h4 style='text-align: center;'>Export</h4>
        <p style='text-align: center; font-size: 0.9rem;'>Multiple formats: PNG, SVG, MP4, JSON, ZIP</p>
    </div>
    """, unsafe_allow_html=True)

st.markdown("<br>", unsafe_allow_html=True)

# ─────────────────────────────────────────────────────────────────────────────
# TABS
# ─────────────────────────────────────────────────────────────────────────────

(TAB_ANALYZE, TAB_GENERATE, TAB_ADVANCED,
 TAB_GALLERY, TAB_LSYSTEM, TAB_MORPH,
 TAB_BATCH, TAB_TUTORIAL, TAB_STATS, TAB_EXPLORER) = st.tabs([
    "📊 Analyze Image",
    "✨ Generate New",
    "🔬 Advanced Analysis",
    "🖼️ Pattern Gallery",
    "🌿 L-System Generator",
    "🔀 Pattern Morphing",
    "📦 Batch Export",
    "📖 Tutorial Mode",
    "📈 Statistics Dashboard",
    "🎲 Random Explorer",
])


# ═════════════════════════════════════════════════════════════════════════════
# TAB 1 – ANALYZE IMAGE (PROFESSIONAL UI)
# ═════════════════════════════════════════════════════════════════════════════

with TAB_ANALYZE:
    st.markdown("### 📊 Professional Image Analysis")
    st.markdown("Upload a Kolam image for comprehensive AI-powered feature extraction and analysis")
    st.markdown("---")
    
    col_left, col_right = st.columns([1, 2])

    with col_left:
        st.markdown("#### 📤 Upload & Configure")
        
        # File uploader with professional styling
        uploaded_file = st.file_uploader(
            "Choose a Kolam image",
            type=["png","jpg","jpeg","bmp"],
            help="Upload a clear, high-resolution image for best results"
        )

        st.markdown("#### 🖼️ Image Processing")
        with st.expander("⚙️ Processing Options", expanded=True):
            preprocess_method = st.selectbox(
                "Preprocessing Method",
                ["default","bilateral","gaussian","median","clahe"],
                index=0,
                help="Choose the image preprocessing technique"
            )
            edge_method = st.selectbox(
                "Edge Detection Method",
                [m.value for m in EdgeDetectionMethod],
                index=0,
                help="Select edge detection algorithm"
            )
            if edge_method == "canny":
                canny_thresh1 = st.slider("Canny Threshold 1", 10, 200, 50)
                canny_thresh2 = st.slider("Canny Threshold 2", 50, 400, 150)
            else:
                canny_thresh1, canny_thresh2 = 50, 150

        st.markdown("#### 🔍 Feature Extraction")
        with st.expander("🎯 Extraction Options", expanded=True):
            skeleton_method = st.selectbox(
                "Skeletonization Method",
                [m.value for m in SkeletonMethod],
                index=2,
                help="Method for extracting pattern skeleton"
            )
            dot_detection_method = st.selectbox(
                "Dot Detection Method",
                [m.value for m in DotDetectionMethod],
                index=0,
                help="Algorithm for detecting dots"
            )
            dot_min_area = st.slider("Min Dot Area", 5, 50, 12, help="Minimum area for dot detection")
            dot_max_area = st.slider("Max Dot Area", 1000, 20000, 6000, help="Maximum area for dot detection")
            snap_grid = st.checkbox("Snap to Grid", value=True, help="Align dots to grid")

        st.markdown("#### 🎨 Visualization Theme")
        theme_name_a = st.selectbox("Display Theme", list(COLOR_THEMES.keys()), key="theme_analyze")
        theme_a = COLOR_THEMES[theme_name_a]

    with col_right:
        if uploaded_file is not None:
            st.markdown("#### 🎯 Analysis Results")
            
            with st.spinner("🔄 Processing image with AI algorithms..."):
                file_bytes = uploaded_file.getvalue()
                
                # Display uploaded image
                col_img1, col_img2, col_img3 = st.columns([1,2,1])
                with col_img2:
                    st.image(uploaded_file, caption="📸 Uploaded Image", use_container_width=True)
                
                # Extract features
                data = extract_kolam_features(
                    file_bytes,
                    stroke_mode="skeleton",
                    dot_min_area=dot_min_area,
                    dot_max_area=dot_max_area,
                    dot_hough_param2=20,
                    snap_grid=snap_grid,
                )
                
                # Update session stats
                st.session_state.session_stats['images_analyzed'] += 1

            st.markdown("""
            <div class="success-box">
                <h4 style='margin: 0;'>✅ Analysis Complete!</h4>
                <p style='margin: 0.5rem 0 0 0;'>Successfully extracted features from your image</p>
            </div>
            """, unsafe_allow_html=True)

            # Key Metrics
            st.markdown("#### 📈 Key Metrics")
            col_m1, col_m2, col_m3, col_m4 = st.columns(4)
            
            with col_m1:
                st.markdown(f"""
                <div class="metric-card">
                    <div class="metric-label">Dot Grid</div>
                    <div class="metric-value">{data.get("dot_grid", "N/A")}</div>
                </div>
                """, unsafe_allow_html=True)
            
            with col_m2:
                st.markdown(f"""
                <div class="metric-card">
                    <div class="metric-label">Kolam Type</div>
                    <div class="metric-value" style="font-size: 1.5rem;">{data.get("kolam_type", "unknown")}</div>
                </div>
                """, unsafe_allow_html=True)
            
            with col_m3:
                st.markdown(f"""
                <div class="metric-card">
                    <div class="metric-label">Symmetry Axes</div>
                    <div class="metric-value">{data.get("symmetry_axes", 0)}</div>
                </div>
                """, unsafe_allow_html=True)
            
            with col_m4:
                st.markdown(f"""
                <div class="metric-card">
                    <div class="metric-label">Dots Found</div>
                    <div class="metric-value">{data['dots_count']}</div>
                </div>
                """, unsafe_allow_html=True)

            # Complexity Score
            cplx = compute_complexity(data)
            st.markdown("#### 🧮 Complexity Analysis")
            
            col_c1, col_c2, col_c3, col_c4, col_c5, col_c6 = st.columns(6)
            metrics = [
                (col_c1, "Dot Density", cplx["dot_density"], "🔵"),
                (col_c2, "Strokes", cplx["stroke_count"], "📏"),
                (col_c3, "Path Length", cplx["path_length"], "📐"),
                (col_c4, "Symmetry", cplx["symmetry"], "↔️"),
                (col_c5, "Curvature", cplx["curvature"], "🌀"),
                (col_c6, "Total Score", cplx["total"], "🏆"),
            ]
            
            for col, label, value, icon in metrics:
                with col:
                    st.markdown(f"""
                    <div class="metric-card">
                        <div style="font-size: 1.5rem;">{icon}</div>
                        <div class="metric-value" style="font-size: 1.5rem;">{value}</div>
                        <div class="metric-label" style="font-size: 0.75rem;">{label}</div>
                    </div>
                    """, unsafe_allow_html=True)

            # Visualization
            st.markdown("#### 🎯 Extracted Pattern Visualization")
            fig = draw_kolam_matplotlib(data,
                stroke_color=theme_a["stroke"],
                bg_color=theme_a["bg"],
                dot_color=theme_a["dot"])
            st.pyplot(fig, clear_figure=True)

            # Download Section
            st.markdown("#### 📥 Export Options")
            cd1, cd2, cd3, cd4 = st.columns(4)
            
            with cd1:
                st.download_button(
                    "📄 JSON Data",
                    json.dumps(data, indent=2),
                    file_name=f"kolam_analysis_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json",
                    mime="application/json",
                    use_container_width=True
                )
            with cd2:
                st.download_button(
                    "🖼️ PNG Image",
                    get_png_bytes(data),
                    file_name=f"kolam_{datetime.now().strftime('%Y%m%d_%H%M%S')}.png",
                    mime="image/png",
                    use_container_width=True
                )
            with cd3:
                st.download_button(
                    "📐 SVG Vector",
                    get_svg_string(data),
                    file_name=f"kolam_{datetime.now().strftime('%Y%m%d_%H%M%S')}.svg",
                    mime="image/svg+xml",
                    use_container_width=True
                )
            with cd4:
                vid = create_video_animation(data, fps=15, duration_sec=5)
                if vid:
                    st.download_button(
                        "🎬 MP4 Video",
                        vid,
                        file_name=f"kolam_{datetime.now().strftime('%Y%m%d_%H%M%S')}.mp4",
                        mime="video/mp4",
                        use_container_width=True
                    )
                    st.session_state.session_stats['exports_created'] += 1

            # Detected Dots Table
            if data.get("dots"):
                st.markdown("#### 📍 Detected Dots Coordinates")
                df = pd.DataFrame(data["dots"], columns=["x","y"])
                st.dataframe(df, use_container_width=True, height=200)
                
                csv_data = df.to_csv(index=False).encode()
                st.download_button(
                    "📥 Download Dots CSV",
                    csv_data,
                    file_name="dots_coordinates.csv",
                    mime="text/csv",
                    use_container_width=True
                )
        else:
            # Welcome message when no file uploaded
            st.markdown("""
            <div class="info-box" style="text-align: center; padding: 3rem;">
                <h2>👆 Upload a Kolam Image to Begin</h2>
                <p style="font-size: 1.1rem; margin-top: 1rem;">
                    Drag and drop your image or click the upload button on the left
                </p>
                <p style="color: #666; margin-top: 1rem;">
                    Supported formats: PNG, JPG, JPEG, BMP<br>
                    Recommended: High-resolution, clear images for best results
                </p>
            </div>
            """, unsafe_allow_html=True)
            
            # Show example
            st.markdown("#### 💡 What You Can Do:")
            col1, col2, col3 = st.columns(3)
            with col1:
                st.markdown("**🔍 Extract Features**")
                st.markdown("- Detect dots and strokes\n- Identify patterns\n- Analyze structure")
            with col2:
                st.markdown("**📊 Get Insights**")
                st.markdown("- Complexity scores\n- Symmetry analysis\n- Grid detection")
            with col3:
                st.markdown("**📥 Export Results**")
                st.markdown("- JSON data\n- PNG/SVG images\n- MP4 animations")


# ═════════════════════════════════════════════════════════════════════════════
# TAB 2 – GENERATE NEW
# ═════════════════════════════════════════════════════════════════════════════

with TAB_GENERATE:
    col_left, col_right = st.columns([1, 2])

    with col_left:
        st.header("⚙️ Generation Parameters")

        st.subheader("📐 Grid")
        grid_rows = st.slider("Rows",    2, 12, 4)
        grid_cols = st.slider("Columns", 2, 12, 4)
        grid_type = st.selectbox("Grid Type",
            ["square","triangular","hexagonal","rectangular"], index=0)
        spacing   = st.slider("Dot Spacing", 10, 50, 20)

        st.subheader("🎨 Pattern")
        pattern_type = st.selectbox("Pattern Type",
            ["sikku","pulli","diagonal","mandala"], index=0)
        connect_all = st.checkbox("Connect All Dots", value=False)
        connect_method = st.selectbox("Connection Method", ["greedy","spiral"]) if connect_all else "greedy"

        st.subheader("🔧 Advanced")
        with st.expander("Advanced Options"):
            offset_factor    = st.slider("Offset Factor (sikku)", 0.1, 0.6, 0.35)
            smoothing_rounds = st.slider("Smoothing Rounds", 0, 4, 0)
            stroke_passes    = st.slider("Stroke Passes", 1, 3, 1)

        st.subheader("↔️ Symmetry")
        symmetry     = st.selectbox("Symmetry Type", ["none","vertical","horizontal","both"])
        radial_order = st.slider("Radial Symmetry Order", 0, 12, 0)

        # Feature 2 – Color Theme
        st.subheader("🎨 Color Theme")
        theme_name_g = st.selectbox("Theme", list(COLOR_THEMES.keys()), key="theme_gen")
        theme_g = COLOR_THEMES[theme_name_g]
        stroke_color = st.color_picker("Override Stroke Color", value=theme_g["stroke"])
        stroke_width = st.slider("Stroke Width", 1, 8, 2)
        seed = st.number_input("Random Seed", value=42, step=1)

        st.subheader("🎬 Animation")
        with st.expander("Animation Settings"):
            anim_fps      = st.slider("FPS", 5, 30, 15)
            anim_duration = st.slider("Duration (sec)", 3, 15, 8)

    with col_right:
        with st.spinner("🎨 Generating kolam..."):
            data = generate_kolam_v2(
                grid_size=(grid_rows, grid_cols),
                grid_type=grid_type,
                pattern_type=pattern_type,
                spacing=spacing,
                seed=seed,
                connect_all=connect_all,
                connect_method=connect_method,
                symmetry=symmetry,
                radial_order=radial_order,
                smoothing_rounds=smoothing_rounds,
                stroke_color=stroke_color,
                stroke_width=stroke_width,
                offset_factor=offset_factor,
                stroke_passes=stroke_passes,
            )

        st.subheader("✨ Generated Kolam")
        fig = draw_kolam_matplotlib(data,
            stroke_color=stroke_color, stroke_width=stroke_width,
            bg_color=theme_g["bg"], dot_color=theme_g["dot"])
        st.pyplot(fig, clear_figure=True)

        # Feature 4 – Complexity Score
        cplx = compute_complexity(data)
        st.subheader("🧮 Complexity Score")
        gc1, gc2, gc3, gc4, gc5, gc6 = st.columns(6)
        gc1.metric("Dots",      cplx["dot_density"])
        gc2.metric("Strokes",   cplx["stroke_count"])
        gc3.metric("Path",      cplx["path_length"])
        gc4.metric("Symmetry",  cplx["symmetry"])
        gc5.metric("Curvature", cplx["curvature"])
        gc6.metric("🏆 Total",  cplx["total"])

        cs1, cs2, cs3 = st.columns(3)
        cs1.metric("Dots",    data["dots_count"])
        cs2.metric("Strokes", len(data["strokes"]))
        cs3.metric("Grid",    data["dot_grid"])

        st.subheader("📥 Downloads")
        gd1, gd2, gd3, gd4 = st.columns(4)
        png_bytes = get_png_bytes(data, stroke_color=stroke_color, stroke_width=stroke_width)
        with gd1:
            st.download_button("📄 JSON", get_json_string(data),
                file_name=f"generated_{datetime.now().strftime('%Y%m%d_%H%M%S')}.json",
                mime="application/json")
        with gd2:
            st.download_button("🖼️ PNG", png_bytes,
                file_name=f"generated_{datetime.now().strftime('%Y%m%d_%H%M%S')}.png",
                mime="image/png")
        with gd3:
            st.download_button("📐 SVG",
                get_svg_string(data, stroke_color=stroke_color, stroke_width=stroke_width),
                file_name=f"generated_{datetime.now().strftime('%Y%m%d_%H%M%S')}.svg",
                mime="image/svg+xml")
        with gd4:
            vid = create_video_animation(data, fps=anim_fps, duration_sec=anim_duration,
                stroke_color=stroke_color, stroke_width=stroke_width)
            if vid:
                st.download_button("🎬 MP4", vid,
                    file_name=f"generated_{datetime.now().strftime('%Y%m%d_%H%M%S')}.mp4",
                    mime="video/mp4")

        st.subheader("🌐 Interactive View")
        plotly_fig = draw_interactive_plotly(data)
        if plotly_fig:
            st.plotly_chart(plotly_fig, use_container_width=True)

        # Save to session for use in Morph / Tutorial / Stats tabs
        st.session_state["last_generated"] = data


# ═════════════════════════════════════════════════════════════════════════════
# TAB 3 – ADVANCED ANALYSIS
# ═════════════════════════════════════════════════════════════════════════════

with TAB_ADVANCED:
    st.header("🔬 Advanced Graph Analysis")
    col_left, col_right = st.columns([1, 2])

    with col_left:
        st.subheader("📤 Input")
        analysis_source = st.radio("Data Source", ["Generate New", "Upload Existing"])

        if analysis_source == "Generate New":
            a_rows    = st.slider("Rows",    2, 8, 4, key="a_rows")
            a_cols    = st.slider("Columns", 2, 8, 4, key="a_cols")
            a_pattern = st.selectbox("Pattern", ["sikku","pulli"], key="a_pattern")
            if st.button("Generate for Analysis"):
                st.session_state["analysis_data"] = generate_kolam_v2(
                    grid_size=(a_rows, a_cols), pattern_type=a_pattern,
                    spacing=25, seed=42)
        else:
            analysis_file = st.file_uploader("Upload JSON", type=["json"])
            if analysis_file:
                st.session_state["analysis_data"] = json.load(analysis_file)

    with col_right:
        if "analysis_data" in st.session_state:
            data = st.session_state["analysis_data"]
            fig = draw_kolam_matplotlib(data)
            st.pyplot(fig, clear_figure=True)

            dots    = data.get("dots", [])
            strokes = data.get("strokes", [])

            if dots and strokes:
                graph = dots_to_graph(dots, strokes)
                if graph:
                    stats = get_graph_statistics(graph)
                    s1, s2, s3, s4 = st.columns(4)
                    s1.metric("Nodes",     stats.get("num_nodes", 0))
                    s2.metric("Edges",     stats.get("num_edges", 0))
                    s3.metric("Connected", "Yes" if stats.get("is_connected") else "No")
                    s4.metric("Density",   f"{stats.get('density', 0):.3f}")

                    st.subheader("🔄 Eulerian Path Analysis")
                    euler = check_eulerian_path(graph)
                    if euler.get("has_eulerian_path"):
                        st.success(f"✅ {euler['message']}")
                    else:
                        st.warning(f"⚠️ {euler['message']}")
                    st.info(f"Odd-degree vertices: {len(euler.get('odd_degree_vertices', []))}")

                    st.subheader("↔️ Symmetry Analysis")
                    sym = analyze_symmetry(dots, strokes)
                    sy1, sy2, sy3 = st.columns(3)
                    sy1.metric("Vertical",   "✓" if sym.get("has_vertical_symmetry")   else "✗")
                    sy2.metric("Horizontal", "✓" if sym.get("has_horizontal_symmetry") else "✗")
                    sy3.metric("Rotational", f"Order {sym.get('symmetry_order', 0)}")

                    st.subheader("📈 Degree Distribution")
                    deg_seq = stats.get("degree_sequence", [])
                    if deg_seq:
                        st.bar_chart(deg_seq)
        else:
            st.info("👆 Generate or upload a Kolam pattern to begin analysis")


# ═════════════════════════════════════════════════════════════════════════════
# TAB 4 – FEATURE 1: PATTERN GALLERY  +  FEATURE 2: COLOR THEMES
#          FEATURE 3: PATTERN COMPARISON
# ═════════════════════════════════════════════════════════════════════════════

with TAB_GALLERY:
    st.header("🖼️ Pattern Gallery")
    st.markdown("Browse pre-built templates, apply color themes, and compare patterns side-by-side.")

    # ── Feature 1: Gallery ──────────────────────────────────────────────────
    st.subheader("📚 Template Library")
    gallery_names = list(GALLERY_TEMPLATES.keys())
    selected_gallery = st.selectbox("Choose a template", gallery_names)
    params = GALLERY_TEMPLATES[selected_gallery]

    # Feature 2: Color Theme
    st.subheader("🎨 Apply Color Theme")
    theme_name_gal = st.selectbox("Color Theme", list(COLOR_THEMES.keys()), key="theme_gallery")
    theme_gal = COLOR_THEMES[theme_name_gal]

    col_g1, col_g2 = st.columns([1, 2])
    with col_g1:
        st.markdown(f"**Template:** {selected_gallery}")
        st.json({k: v for k, v in params.items() if k not in ("stroke_color",)})

    with col_g2:
        with st.spinner("Rendering template..."):
            gal_data = generate_kolam_v2(**params)

        fig = draw_kolam_matplotlib(gal_data,
            stroke_color=theme_gal["stroke"],
            bg_color=theme_gal["bg"],
            dot_color=theme_gal["dot"])
        st.pyplot(fig, clear_figure=True)

        cplx = compute_complexity(gal_data)
        gc1, gc2, gc3 = st.columns(3)
        gc1.metric("Dots",    gal_data["dots_count"])
        gc2.metric("Strokes", len(gal_data["strokes"]))
        gc3.metric("🏆 Score", cplx["total"])

        st.download_button("🖼️ Download PNG",
            get_png_bytes(gal_data, stroke_color=theme_gal["stroke"]),
            file_name=f"{selected_gallery.replace(' ','_')}.png",
            mime="image/png")

        st.session_state["gallery_data"] = gal_data

    # ── Feature 3: Pattern Comparison ───────────────────────────────────────
    st.divider()
    st.subheader("⚖️ Pattern Comparison")
    st.markdown("Compare two templates side-by-side with complexity scores.")

    cmp_col1, cmp_col2 = st.columns(2)
    with cmp_col1:
        cmp_a_name = st.selectbox("Pattern A", gallery_names, index=0, key="cmp_a")
        cmp_theme_a = st.selectbox("Theme A", list(COLOR_THEMES.keys()), key="cmp_ta")
    with cmp_col2:
        cmp_b_name = st.selectbox("Pattern B", gallery_names, index=1, key="cmp_b")
        cmp_theme_b = st.selectbox("Theme B", list(COLOR_THEMES.keys()), key="cmp_tb")

    if st.button("🔍 Compare Patterns"):
        with st.spinner("Rendering comparison..."):
            data_a = generate_kolam_v2(**GALLERY_TEMPLATES[cmp_a_name])
            data_b = generate_kolam_v2(**GALLERY_TEMPLATES[cmp_b_name])
            ta = COLOR_THEMES[cmp_theme_a]
            tb = COLOR_THEMES[cmp_theme_b]
            cplx_a = compute_complexity(data_a)
            cplx_b = compute_complexity(data_b)

        fig_a = draw_kolam_matplotlib(data_a,
            stroke_color=ta["stroke"], bg_color=ta["bg"], dot_color=ta["dot"])
        fig_b = draw_kolam_matplotlib(data_b,
            stroke_color=tb["stroke"], bg_color=tb["bg"], dot_color=tb["dot"])

        r1, r2 = st.columns(2)
        with r1:
            st.markdown(f"**{cmp_a_name}**")
            st.pyplot(fig_a, clear_figure=True)
            st.table(pd.DataFrame([cplx_a]).T.rename(columns={0: "Score"}))
        with r2:
            st.markdown(f"**{cmp_b_name}**")
            st.pyplot(fig_b, clear_figure=True)
            st.table(pd.DataFrame([cplx_b]).T.rename(columns={0: "Score"}))

        # Delta comparison
        st.subheader("📊 Score Delta (A vs B)")
        delta = {k: round(cplx_a.get(k, 0) - cplx_b.get(k, 0), 1)
                 for k in ["dot_density","stroke_count","path_length","symmetry","curvature","total"]}
        st.bar_chart(pd.DataFrame(delta, index=["A - B"]).T)

        # Save for morphing
        st.session_state["morph_data_a"] = data_a
        st.session_state["morph_data_b"] = data_b
        st.success("✅ Patterns saved — open the 🔀 Pattern Morphing tab to blend them.")


# ═════════════════════════════════════════════════════════════════════════════
# TAB 5 – FEATURE 5: L-SYSTEM GENERATOR
# ═════════════════════════════════════════════════════════════════════════════

with TAB_LSYSTEM:
    st.header("🌿 L-System Kolam Generator")
    st.markdown(
        "Generate fractal-like Kolam patterns using **Lindenmayer Systems** — "
        "a formal grammar that produces complex geometry from simple rules."
    )

    ls_col1, ls_col2 = st.columns([1, 2])

    with ls_col1:
        preset_name = st.selectbox("L-System Preset", list(LSYSTEM_PRESETS.keys()))
        preset = LSYSTEM_PRESETS[preset_name]

        st.markdown("**Grammar Rules**")
        st.code(
            f"Axiom : {preset['axiom']}\n" +
            "\n".join(f"{k} → {v}" for k, v in preset["rules"].items()),
            language="text"
        )

        ls_iters  = st.slider("Iterations",  1, 6, preset["iters"])
        ls_step   = st.slider("Step Size",   2, 20, preset["step"])
        ls_angle  = st.slider("Turn Angle°", 5, 180, preset["angle"])

        ls_theme  = st.selectbox("Color Theme", list(COLOR_THEMES.keys()), key="ls_theme")
        ls_t      = COLOR_THEMES[ls_theme]
        ls_color  = st.color_picker("Stroke Color", value=ls_t["stroke"])
        ls_width  = st.slider("Stroke Width", 1, 5, 2, key="ls_width")

    with ls_col2:
        with st.spinner("🌿 Generating L-System pattern..."):
            ls_data = generate_lsystem_kolam(
                preset_name, iterations=ls_iters, step=ls_step,
                angle=ls_angle, stroke_color=ls_color, stroke_width=ls_width)

        st.subheader(f"🌿 {preset_name}")
        fig = draw_kolam_matplotlib(ls_data,
            stroke_color=ls_color, stroke_width=ls_width,
            bg_color=ls_t["bg"], dot_color=ls_t["dot"])
        st.pyplot(fig, clear_figure=True)

        lm1, lm2, lm3 = st.columns(3)
        lm1.metric("Strokes",    len(ls_data["strokes"]))
        lm2.metric("Iterations", ls_iters)
        lm3.metric("🏆 Score",   compute_complexity(ls_data)["total"])

        ls_d1, ls_d2, ls_d3 = st.columns(3)
        with ls_d1:
            st.download_button("📄 JSON", get_json_string(ls_data),
                file_name=f"lsystem_{preset_name.replace(' ','_')}.json",
                mime="application/json")
        with ls_d2:
            st.download_button("🖼️ PNG",
                get_png_bytes(ls_data, stroke_color=ls_color, stroke_width=ls_width),
                file_name=f"lsystem_{preset_name.replace(' ','_')}.png",
                mime="image/png")
        with ls_d3:
            st.download_button("📐 SVG",
                get_svg_string(ls_data, stroke_color=ls_color, stroke_width=ls_width),
                file_name=f"lsystem_{preset_name.replace(' ','_')}.svg",
                mime="image/svg+xml")

        st.session_state["lsystem_data"] = ls_data

        # Interactive view
        plotly_ls = draw_interactive_plotly(ls_data)
        if plotly_ls:
            st.subheader("🌐 Interactive View")
            st.plotly_chart(plotly_ls, use_container_width=True)


# ═════════════════════════════════════════════════════════════════════════════
# TAB 6 – FEATURE 6: PATTERN MORPHING
# ═════════════════════════════════════════════════════════════════════════════

with TAB_MORPH:
    st.header("🔀 Pattern Morphing")
    st.markdown(
        "Smoothly **interpolate** between two Kolam patterns. "
        "Use the slider to blend from Pattern A (0) to Pattern B (1)."
    )

    morph_src = st.radio("Source Patterns",
        ["Use Gallery Comparison", "Generate Two New Patterns"], key="morph_src")

    if morph_src == "Use Gallery Comparison":
        if "morph_data_a" in st.session_state and "morph_data_b" in st.session_state:
            m_data_a = st.session_state["morph_data_a"]
            m_data_b = st.session_state["morph_data_b"]
            st.success("✅ Using patterns from Gallery Comparison tab.")
        else:
            st.warning("⚠️ No comparison patterns found. Compare two patterns in the Gallery tab first, or choose 'Generate Two New Patterns'.")
            m_data_a = m_data_b = None
    else:
        mc1, mc2 = st.columns(2)
        with mc1:
            st.markdown("**Pattern A**")
            ma_rows = st.slider("Rows A",    2, 8, 4, key="ma_r")
            ma_cols = st.slider("Cols A",    2, 8, 4, key="ma_c")
            ma_pat  = st.selectbox("Pattern A", ["sikku","pulli","diagonal"], key="ma_p")
            ma_seed = st.number_input("Seed A", value=1, step=1, key="ma_s")
        with mc2:
            st.markdown("**Pattern B**")
            mb_rows = st.slider("Rows B",    2, 8, 5, key="mb_r")
            mb_cols = st.slider("Cols B",    2, 8, 5, key="mb_c")
            mb_pat  = st.selectbox("Pattern B", ["sikku","pulli","diagonal"], index=1, key="mb_p")
            mb_seed = st.number_input("Seed B", value=99, step=1, key="mb_s")

        m_data_a = generate_kolam_v2(grid_size=(ma_rows, ma_cols), pattern_type=ma_pat,
                                     spacing=24, seed=int(ma_seed))
        m_data_b = generate_kolam_v2(grid_size=(mb_rows, mb_cols), pattern_type=mb_pat,
                                     spacing=24, seed=int(mb_seed))

    if m_data_a and m_data_b:
        t_val = st.slider("Morph t  (0 = A, 1 = B)", 0.0, 1.0, 0.5, step=0.05)

        morph_theme = st.selectbox("Color Theme", list(COLOR_THEMES.keys()), key="morph_theme")
        mt = COLOR_THEMES[morph_theme]

        with st.spinner("🔀 Morphing..."):
            morphed = morph_patterns(m_data_a, m_data_b, t_val)

        mr1, mr2, mr3 = st.columns(3)
        with mr1:
            st.markdown("**Pattern A**")
            fig_a = draw_kolam_matplotlib(m_data_a, bg_color=mt["bg"], dot_color=mt["dot"])
            st.pyplot(fig_a, clear_figure=True)
        with mr2:
            st.markdown(f"**Morphed (t={t_val:.2f})**")
            fig_m = draw_kolam_matplotlib(morphed,
                stroke_color=morphed["render"]["stroke_color"],
                bg_color=mt["bg"], dot_color=mt["dot"])
            st.pyplot(fig_m, clear_figure=True)
        with mr3:
            st.markdown("**Pattern B**")
            fig_b = draw_kolam_matplotlib(m_data_b, bg_color=mt["bg"], dot_color=mt["dot"])
            st.pyplot(fig_b, clear_figure=True)

        st.download_button("🖼️ Download Morphed PNG",
            get_png_bytes(morphed, stroke_color=morphed["render"]["stroke_color"]),
            file_name=f"morphed_t{int(t_val*100)}.png", mime="image/png")

        # Animate morph as video
        if st.button("🎬 Generate Morph Animation (MP4)"):
            frames_data = []
            for ti in np.linspace(0, 1, 30):
                frames_data.append(morph_patterns(m_data_a, m_data_b, float(ti)))
            # Build video from frames
            all_pts = [p for d in frames_data for s in d["strokes"] for p in s["points"]]
            if all_pts:
                xs = [p[0] for p in all_pts]; ys = [p[1] for p in all_pts]
                min_x, min_y = min(xs)-30, min(ys)-30
                W = max(int(max(xs)-min_x+30), 200)
                H = max(int(max(ys)-min_y+30), 200)
                fourcc = cv2.VideoWriter_fourcc(*"mp4v")
                with tempfile.NamedTemporaryFile(suffix=".mp4", delete=False) as tmp:
                    tmp_path = tmp.name
                vid_w = cv2.VideoWriter(tmp_path, fourcc, 10, (W, H))
                for fd in frames_data:
                    frame = np.ones((H, W, 3), dtype=np.uint8) * 255
                    sc = fd["render"]["stroke_color"].lstrip("#")
                    bgr = tuple(int(sc[i:i+2], 16) for i in (4, 2, 0))
                    for s in fd["strokes"]:
                        pts = s["points"]
                        if len(pts) >= 2:
                            arr = np.array([[int(p[0]-min_x), int(p[1]-min_y)] for p in pts], np.int32)
                            cv2.polylines(frame, [arr.reshape(-1,1,2)], False, bgr, 2)
                    vid_w.write(frame)
                vid_w.release()
                with open(tmp_path, "rb") as f:
                    vid_bytes = f.read()
                os.unlink(tmp_path)
                st.download_button("⬇️ Download Morph MP4", vid_bytes,
                    file_name="morph_animation.mp4", mime="video/mp4")


# ═════════════════════════════════════════════════════════════════════════════
# TAB 7 – FEATURE 7: BATCH EXPORT
# ═════════════════════════════════════════════════════════════════════════════

with TAB_BATCH:
    st.header("📦 Batch Export")
    st.markdown(
        "Generate **multiple Kolam patterns** at once and download them all "
        "as a single ZIP archive."
    )

    bc1, bc2 = st.columns([1, 2])

    with bc1:
        st.subheader("⚙️ Batch Settings")
        batch_source = st.radio("Source", ["All Gallery Templates", "Random Patterns", "Custom Grid"])

        if batch_source == "Random Patterns":
            batch_n    = st.slider("Number of patterns", 2, 20, 6)
            batch_seed = st.number_input("Seed offset", value=0, step=1)
        elif batch_source == "Custom Grid":
            batch_n    = st.slider("Number of patterns", 2, 12, 4)
            batch_rows = st.slider("Rows",    2, 8, 4, key="batch_rows")
            batch_cols = st.slider("Cols",    2, 8, 4, key="batch_cols")
            batch_pats = st.multiselect("Pattern Types",
                ["sikku","pulli","diagonal","mandala"],
                default=["sikku","pulli"])
            batch_seed = st.number_input("Seed start", value=0, step=1)

        st.subheader("📁 Export Options")
        inc_png  = st.checkbox("Include PNG",  value=True)
        inc_json = st.checkbox("Include JSON", value=True)
        inc_svg  = st.checkbox("Include SVG",  value=False)

        batch_theme = st.selectbox("Color Theme", list(COLOR_THEMES.keys()), key="batch_theme")
        bt = COLOR_THEMES[batch_theme]

    with bc2:
        if st.button("🚀 Generate & Preview Batch"):
            with st.spinner("Generating batch..."):
                if batch_source == "All Gallery Templates":
                    batch_patterns = [generate_kolam_v2(**p) for p in GALLERY_TEMPLATES.values()]
                    batch_labels   = list(GALLERY_TEMPLATES.keys())
                elif batch_source == "Random Patterns":
                    batch_patterns = generate_random_batch(batch_n, seed_offset=int(batch_seed))
                    batch_labels   = [f"Random {i+1}" for i in range(len(batch_patterns))]
                else:
                    pats = batch_pats if batch_pats else ["sikku"]
                    batch_patterns = []
                    for i in range(batch_n):
                        pat = pats[i % len(pats)]
                        batch_patterns.append(generate_kolam_v2(
                            grid_size=(batch_rows, batch_cols),
                            pattern_type=pat, spacing=22,
                            seed=int(batch_seed)+i))
                    batch_labels = [f"Pattern {i+1}" for i in range(len(batch_patterns))]

            st.session_state["batch_patterns"] = batch_patterns
            st.session_state["batch_labels"]   = batch_labels

            # Preview grid
            cols_per_row = 3
            for row_start in range(0, len(batch_patterns), cols_per_row):
                row_cols = st.columns(cols_per_row)
                for ci, idx in enumerate(range(row_start, min(row_start+cols_per_row, len(batch_patterns)))):
                    with row_cols[ci]:
                        st.markdown(f"**{batch_labels[idx]}**")
                        fig = draw_kolam_matplotlib(batch_patterns[idx],
                            stroke_color=bt["stroke"], bg_color=bt["bg"], dot_color=bt["dot"])
                        st.pyplot(fig, clear_figure=True)
                        cplx = compute_complexity(batch_patterns[idx])
                        st.caption(f"Dots: {batch_patterns[idx]['dots_count']} | "
                                   f"Strokes: {len(batch_patterns[idx]['strokes'])} | "
                                   f"Score: {cplx['total']}")

        if "batch_patterns" in st.session_state:
            st.divider()
            if st.button("📦 Build & Download ZIP"):
                with st.spinner("Building ZIP..."):
                    zip_bytes = build_batch_zip(
                        st.session_state["batch_patterns"],
                        include_png=inc_png,
                        include_json=inc_json,
                        include_svg=inc_svg,
                    )
                st.download_button(
                    "⬇️ Download ZIP",
                    zip_bytes,
                    file_name=f"kolam_batch_{datetime.now().strftime('%Y%m%d_%H%M%S')}.zip",
                    mime="application/zip",
                )
                st.success(f"✅ ZIP contains {len(st.session_state['batch_patterns'])} patterns.")


# ═════════════════════════════════════════════════════════════════════════════
# TAB 8 – FEATURE 8: DRAWING TUTORIAL MODE
# ═════════════════════════════════════════════════════════════════════════════

with TAB_TUTORIAL:
    st.header("📖 Drawing Tutorial Mode")
    st.markdown(
        "Learn how to draw a Kolam step-by-step. "
        "Each step reveals the next stroke so you can follow along."
    )

    tut_col1, tut_col2 = st.columns([1, 2])

    with tut_col1:
        tut_source = st.radio("Pattern Source",
            ["Use Last Generated", "Choose Gallery Template", "Quick Generate"])

        if tut_source == "Use Last Generated":
            tut_data = st.session_state.get("last_generated", None)
            if tut_data is None:
                st.warning("No generated pattern found. Go to Generate New tab first.")
        elif tut_source == "Choose Gallery Template":
            tut_tmpl = st.selectbox("Template", list(GALLERY_TEMPLATES.keys()), key="tut_tmpl")
            tut_data = generate_kolam_v2(**GALLERY_TEMPLATES[tut_tmpl])
        else:
            tut_rows = st.slider("Rows",    2, 6, 3, key="tut_r")
            tut_cols = st.slider("Cols",    2, 6, 3, key="tut_c")
            tut_pat  = st.selectbox("Pattern", ["sikku","pulli","diagonal"], key="tut_p")
            tut_data = generate_kolam_v2(grid_size=(tut_rows, tut_cols),
                                         pattern_type=tut_pat, spacing=28, seed=7)

        tut_theme = st.selectbox("Color Theme", list(COLOR_THEMES.keys()), key="tut_theme")
        tt = COLOR_THEMES[tut_theme]

    with tut_col2:
        if tut_data:
            steps = get_tutorial_steps(tut_data)
            total_steps = len(steps)

            step_idx = st.slider("Step", 0, total_steps - 1, 0,
                                 format="Step %d")
            step = steps[step_idx]

            st.markdown(f"### {step['title']}")
            st.info(step["description"])

            # Build partial data for this step
            partial_data = dict(tut_data)
            partial_data["strokes"] = step["strokes_so_far"]
            partial_data["dots"]    = step["dots"]

            fig = draw_kolam_matplotlib(partial_data,
                stroke_color=tt["stroke"], bg_color=tt["bg"], dot_color=tt["dot"])

            # Highlight current stroke in red
            if step["highlight_stroke"]:
                import matplotlib.pyplot as plt
                ax = fig.axes[0]
                hs = step["highlight_stroke"]
                hpts = hs.get("points", [])
                if len(hpts) >= 2:
                    hx = [p[0] for p in hpts]
                    hy = [p[1] for p in hpts]
                    ax.plot(hx, hy, color="#ff4444", linewidth=3,
                            linestyle="--", label="Current stroke")
                    ax.legend(loc="upper right", fontsize=8)

            st.pyplot(fig, clear_figure=True)

            # Progress bar
            progress = step_idx / max(1, total_steps - 1)
            st.progress(progress, text=f"Progress: {step_idx}/{total_steps-1} steps")

            nav1, nav2, nav3 = st.columns(3)
            with nav1:
                if st.button("⏮ First"):
                    st.session_state["tut_step"] = 0
            with nav2:
                st.markdown(f"<center>Step {step_idx+1} / {total_steps}</center>",
                            unsafe_allow_html=True)
            with nav3:
                if st.button("⏭ Last"):
                    st.session_state["tut_step"] = total_steps - 1


# ═════════════════════════════════════════════════════════════════════════════
# TAB 9 – FEATURE 9: STATISTICS DASHBOARD
# ═════════════════════════════════════════════════════════════════════════════

with TAB_STATS:
    st.header("📈 Statistics Dashboard")
    st.markdown(
        "Deep-dive analytics for any Kolam pattern — stroke length distributions, "
        "dot spacing, bounding box, and more."
    )

    stat_src = st.radio("Data Source",
        ["Use Last Generated", "Choose Gallery Template", "Upload JSON"], key="stat_src")

    if stat_src == "Use Last Generated":
        stat_data = st.session_state.get("last_generated", None)
        if stat_data is None:
            st.warning("No generated pattern found. Go to Generate New tab first.")
    elif stat_src == "Choose Gallery Template":
        stat_tmpl = st.selectbox("Template", list(GALLERY_TEMPLATES.keys()), key="stat_tmpl")
        stat_data = generate_kolam_v2(**GALLERY_TEMPLATES[stat_tmpl])
    else:
        stat_file = st.file_uploader("Upload JSON", type=["json"], key="stat_upload")
        stat_data = json.load(stat_file) if stat_file else None

    if stat_data:
        stats = compute_statistics(stat_data)
        cplx  = compute_complexity(stat_data)

        st.subheader("🔢 Key Metrics")
        m1, m2, m3, m4, m5, m6 = st.columns(6)
        m1.metric("Dots",           stats["n_dots"])
        m2.metric("Strokes",        stats["n_strokes"])
        m3.metric("Total Path (px)", stats["total_path_length"])
        m4.metric("Avg Stroke",     stats["avg_stroke_length"])
        m5.metric("Avg NN Dist",    stats["avg_nn_dist"])
        m6.metric("🏆 Complexity",  cplx["total"])

        st.subheader("📊 Stroke Length Distribution")
        if stats["stroke_lengths"]:
            df_sl = pd.DataFrame({"Stroke Length (px)": stats["stroke_lengths"]})
            st.bar_chart(df_sl)

        st.subheader("📊 Stroke Point Count Distribution")
        if stats["stroke_point_counts"]:
            df_pc = pd.DataFrame({"Points per Stroke": stats["stroke_point_counts"]})
            st.bar_chart(df_pc)

        st.subheader("📊 Nearest-Neighbour Dot Distances")
        if stats["nn_distances"]:
            df_nn = pd.DataFrame({"NN Distance (px)": stats["nn_distances"]})
            st.bar_chart(df_nn)

        st.subheader("📐 Bounding Box")
        bb = stats.get("bounding_box", {})
        if bb:
            bb1, bb2, bb3, bb4 = st.columns(4)
            bb1.metric("Width (px)",  bb.get("width", 0))
            bb2.metric("Height (px)", bb.get("height", 0))
            bb3.metric("Min X",       bb.get("min_x", 0))
            bb4.metric("Min Y",       bb.get("min_y", 0))

        st.subheader("🧮 Complexity Breakdown")
        cplx_df = pd.DataFrame({
            "Dimension": ["Dot Density","Stroke Count","Path Length","Symmetry","Curvature"],
            "Score":     [cplx["dot_density"], cplx["stroke_count"],
                          cplx["path_length"], cplx["symmetry"], cplx["curvature"]],
        }).set_index("Dimension")
        st.bar_chart(cplx_df)

        st.subheader("📋 Full Statistics Table")
        flat = {
            "Kolam Type":        stats["kolam_type"],
            "Dot Grid":          stats["dot_grid"],
            "Symmetry Axes":     stats["symmetry_axes"],
            "Dots":              stats["n_dots"],
            "Strokes":           stats["n_strokes"],
            "Total Path (px)":   stats["total_path_length"],
            "Avg Stroke (px)":   stats["avg_stroke_length"],
            "Max Stroke (px)":   stats["max_stroke_length"],
            "Min Stroke (px)":   stats["min_stroke_length"],
            "Avg NN Dist (px)":  stats["avg_nn_dist"],
            "Complexity Score":  cplx["total"],
        }
        st.table(pd.DataFrame(flat.items(), columns=["Metric", "Value"]))

        st.download_button("📥 Download Stats JSON",
            json.dumps({**stats, "complexity": cplx}, indent=2),
            file_name="kolam_stats.json", mime="application/json")


# ═════════════════════════════════════════════════════════════════════════════
# TAB 10 – FEATURE 10: RANDOM PATTERN EXPLORER
# ═════════════════════════════════════════════════════════════════════════════

with TAB_EXPLORER:
    st.header("🎲 Random Pattern Explorer")
    st.markdown(
        "Auto-generate a gallery of random Kolam patterns. "
        "Click **Shuffle** to get a fresh set, then pick your favourite."
    )

    exp_col1, exp_col2 = st.columns([1, 3])

    with exp_col1:
        exp_n    = st.slider("Patterns to generate", 3, 12, 6)
        exp_cols = st.slider("Columns in grid",       2, 4,  3)
        exp_theme = st.selectbox("Color Theme", list(COLOR_THEMES.keys()), key="exp_theme")
        et = COLOR_THEMES[exp_theme]

        if st.button("🎲 Shuffle"):
            import time
            st.session_state["exp_seed"] = int(time.time()) % 10000

        exp_seed = st.session_state.get("exp_seed", 0)
        st.caption(f"Current seed: {exp_seed}")

    with exp_col2:
        with st.spinner("Generating random patterns..."):
            exp_patterns = generate_random_batch(exp_n, seed_offset=exp_seed)

        # Display grid
        for row_start in range(0, len(exp_patterns), exp_cols):
            row_cols = st.columns(exp_cols)
            for ci, idx in enumerate(range(row_start, min(row_start+exp_cols, len(exp_patterns)))):
                with row_cols[ci]:
                    p = exp_patterns[idx]
                    cplx = compute_complexity(p)
                    fig = draw_kolam_matplotlib(p,
                        stroke_color=p["render"]["stroke_color"],
                        bg_color=et["bg"], dot_color=et["dot"])
                    st.pyplot(fig, clear_figure=True)
                    st.caption(
                        f"**{p['kolam_type']}** | {p['dot_grid']} | "
                        f"Score: {cplx['total']}"
                    )
                    st.download_button(
                        f"⬇️ PNG #{idx+1}",
                        get_png_bytes(p, stroke_color=p["render"]["stroke_color"]),
                        file_name=f"random_{exp_seed}_{idx+1}.png",
                        mime="image/png",
                        key=f"exp_dl_{exp_seed}_{idx}",
                    )

        # Favourite picker
        st.divider()
        st.subheader("⭐ Pick a Favourite")
        fav_idx = st.selectbox("Select pattern #",
            list(range(1, len(exp_patterns)+1)),
            format_func=lambda i: f"Pattern {i} – {exp_patterns[i-1]['kolam_type']}",
            key="fav_pick")
        fav = exp_patterns[fav_idx - 1]

        fv1, fv2 = st.columns([1, 2])
        with fv1:
            st.json(fav.get("generation_params", {}))
        with fv2:
            fig_fav = draw_kolam_matplotlib(fav,
                stroke_color=fav["render"]["stroke_color"],
                bg_color=et["bg"], dot_color=et["dot"])
            st.pyplot(fig_fav, clear_figure=True)
            st.download_button("📄 Download JSON",
                get_json_string(fav),
                file_name=f"favourite_{exp_seed}_{fav_idx}.json",
                mime="application/json",
                key=f"fav_json_{exp_seed}_{fav_idx}")
            # Save to session for use in other tabs
            if st.button("💾 Use in Generate Tab", key=f"fav_use_{exp_seed}_{fav_idx}"):
                st.session_state["last_generated"] = fav
                st.success("✅ Saved as last generated pattern. Open Generate New or Tutorial tab.")

# ─────────────────────────────────────────────────────────────────────────────
# FOOTER
# ─────────────────────────────────────────────────────────────────────────────

st.divider()
st.markdown("""
<div style='text-align:center; color:#666;'>
    <p>🎨 Kolam Analysis & Generation Platform — Enhanced Edition</p>
    <p>Built with Streamlit · OpenCV · NetworkX · Matplotlib · Plotly</p>
    <p>10 new features: Gallery · Color Themes · Comparison · Complexity Score ·
       L-System · Morphing · Batch Export · Tutorial · Statistics · Random Explorer</p>
</div>
""", unsafe_allow_html=True)
