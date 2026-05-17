# Kolam Image-to-Pattern & Generator — Enhanced Edition

A comprehensive platform to extract, analyze, and generate Kolam patterns with **10 powerful new features**.

## 🆕 What's New — Enhanced Edition

This version adds **10 major features**:

1. 🖼️ **Pattern Gallery** — 8 pre-built templates
2. 🎨 **Color Themes** — 10 beautiful palettes
3. ⚖️ **Pattern Comparison** — Side-by-side analysis
4. 🧮 **Complexity Score** — Mathematical scoring (0-100)
5. 🌿 **L-System Generator** — Fractal patterns
6. 🔀 **Pattern Morphing** — Blend two patterns
7. 📦 **Batch Export** — Generate multiple patterns as ZIP
8. 📖 **Tutorial Mode** — Step-by-step drawing guide
9. 📈 **Statistics Dashboard** — Deep analytics
10. 🎲 **Random Explorer** — Auto-generate & browse

**📖 See [FEATURES.md](FEATURES.md) for detailed documentation**  
**🚀 See [QUICKSTART.md](QUICKSTART.md) for 5-minute tour**

---

## Setup

```bash
# Activate virtual environment
enva\Scripts\activate  # Windows

# Install dependencies
pip install -r requirements.txt

# Test features (optional)
python test_features.py
```

## Run

```bash
streamlit run app.py
```

Open browser at `http://localhost:8501`

---

## Core Features (Original)
- Upload image → extract dots, symmetry, shapes, kolam type → JSON
- Redraw from JSON using Matplotlib
- Generate new kolam by grid size, pattern type, symmetry → JSON + PNG
- Side-by-side view, downloads for JSON and PNG
- Educational notes on geometry and recursion
- Video animation export (MP4)
- Interactive Plotly visualizations
- Graph theory analysis (Eulerian paths, symmetry)

## New Features (Enhanced Edition)
- **Pattern Gallery** with 8 professional templates
- **10 Color Themes** for instant visual customization
- **Pattern Comparison** with complexity metrics
- **Complexity Scoring** system (0-100 scale)
- **L-System Generator** with 6 fractal presets
- **Pattern Morphing** with animation export
- **Batch Export** to ZIP (PNG/JSON/SVG)
- **Tutorial Mode** for learning stroke sequences
- **Statistics Dashboard** with charts and analytics
- **Random Explorer** for discovering new patterns

---

## Quick Start

### 1. Try the Gallery
```
Open app → Gallery tab → Select "Hexagonal Mandala" → Choose theme → Download
```

### 2. Generate L-System Fractal
```
Open app → L-System tab → Select "Dragon Curve" → Adjust iterations → Generate
```

### 3. Morph Two Patterns
```
Open app → Gallery tab → Compare two patterns → Morphing tab → Adjust slider
```

### 4. Batch Export
```
Open app → Batch Export tab → Select "Random Patterns" → Generate → Download ZIP
```

---

## Documentation

- **[FEATURES.md](FEATURES.md)** — Detailed feature documentation
- **[QUICKSTART.md](QUICKSTART.md)** — 5-minute getting started guide
- **[TODO.md](TODO.md)** — Development tasks and roadmap

---

## Project Structure

```
project_new_hackation_kolam/
├── app.py                    # Main Streamlit app (ENHANCED)
├── src/
│   ├── features.py           # NEW: 10 new features
│   ├── extractor.py          # Image analysis
│   ├── generator_v2.py       # Pattern generation
│   ├── graph_analysis.py     # Graph theory
│   ├── image_processor.py    # Image processing
│   └── visualization.py      # Rendering & export
├── test_features.py          # NEW: Feature tests
├── requirements.txt          # Dependencies
├── README.md                 # This file
├── FEATURES.md               # NEW: Feature docs
└── QUICKSTART.md             # NEW: Quick start guide
```

---

## Notes
- The extractor is heuristic and may need tuning per image quality
- Try high-contrast images with visible dots and lines for best results
- L-System iterations >6 may cause performance issues
- Pattern morphing works best with similar complexity patterns

---

## Technologies

- **Streamlit** — Web interface
- **OpenCV** — Image processing & video
- **NumPy** — Numerical computing
- **Matplotlib** — Rendering
- **Plotly** — Interactive charts
- **NetworkX** — Graph analysis
- **scikit-image** — Image processing
- **SciPy** — Scientific computing

---

## License

Same as original project.

---

**🎨 Enjoy creating beautiful Kolam patterns! ✨**
