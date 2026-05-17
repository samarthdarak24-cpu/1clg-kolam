"""
Test script for all 10 new features
Run this to verify all features work correctly
"""

import json
import sys
from src.features import (
    GALLERY_TEMPLATES, COLOR_THEMES,
    compute_complexity, compute_statistics,
    generate_lsystem_kolam, LSYSTEM_PRESETS,
    morph_patterns, build_batch_zip,
    get_tutorial_steps, generate_random_batch,
)
from src.generator_v2 import generate_kolam

print("=" * 70)
print("🧪 Testing Kolam Platform — 10 New Features")
print("=" * 70)

# Test 1: Pattern Gallery
print("\n1️⃣  Testing Pattern Gallery...")
try:
    assert len(GALLERY_TEMPLATES) == 8, "Should have 8 templates"
    template = GALLERY_TEMPLATES["Classic 5×5 Sikku"]
    data = generate_kolam(**template)
    assert data["dots_count"] > 0, "Should have dots"
    assert len(data["strokes"]) > 0, "Should have strokes"
    print("   ✅ Pattern Gallery: OK")
except Exception as e:
    print(f"   ❌ Pattern Gallery: FAILED - {e}")
    sys.exit(1)

# Test 2: Color Themes
print("\n2️⃣  Testing Color Themes...")
try:
    assert len(COLOR_THEMES) == 10, "Should have 10 themes"
    theme = COLOR_THEMES["Rangoli Red"]
    assert "stroke" in theme, "Theme should have stroke color"
    assert "bg" in theme, "Theme should have background color"
    assert "dot" in theme, "Theme should have dot color"
    print("   ✅ Color Themes: OK")
except Exception as e:
    print(f"   ❌ Color Themes: FAILED - {e}")
    sys.exit(1)

# Test 3: Pattern Comparison (implicit in complexity)
print("\n3️⃣  Testing Pattern Comparison...")
try:
    data_a = generate_kolam(grid_size=(3, 3), pattern_type="sikku", spacing=20, seed=1)
    data_b = generate_kolam(grid_size=(4, 4), pattern_type="pulli", spacing=20, seed=2)
    cplx_a = compute_complexity(data_a)
    cplx_b = compute_complexity(data_b)
    assert "total" in cplx_a, "Should have total score"
    assert "total" in cplx_b, "Should have total score"
    delta = cplx_a["total"] - cplx_b["total"]
    print(f"   Pattern A score: {cplx_a['total']:.1f}")
    print(f"   Pattern B score: {cplx_b['total']:.1f}")
    print(f"   Delta: {delta:.1f}")
    print("   ✅ Pattern Comparison: OK")
except Exception as e:
    print(f"   ❌ Pattern Comparison: FAILED - {e}")
    sys.exit(1)

# Test 4: Complexity Score
print("\n4️⃣  Testing Complexity Score...")
try:
    data = generate_kolam(grid_size=(5, 5), pattern_type="sikku", spacing=25, seed=42)
    cplx = compute_complexity(data)
    assert "dot_density" in cplx, "Should have dot_density"
    assert "stroke_count" in cplx, "Should have stroke_count"
    assert "path_length" in cplx, "Should have path_length"
    assert "symmetry" in cplx, "Should have symmetry"
    assert "curvature" in cplx, "Should have curvature"
    assert "total" in cplx, "Should have total"
    assert 0 <= cplx["total"] <= 100, "Total should be 0-100"
    print(f"   Complexity breakdown:")
    print(f"     Dot Density:  {cplx['dot_density']:.1f}/20")
    print(f"     Stroke Count: {cplx['stroke_count']:.1f}/20")
    print(f"     Path Length:  {cplx['path_length']:.1f}/20")
    print(f"     Symmetry:     {cplx['symmetry']:.1f}/20")
    print(f"     Curvature:    {cplx['curvature']:.1f}/20")
    print(f"     🏆 TOTAL:     {cplx['total']:.1f}/100")
    print("   ✅ Complexity Score: OK")
except Exception as e:
    print(f"   ❌ Complexity Score: FAILED - {e}")
    sys.exit(1)

# Test 5: L-System Generator
print("\n5️⃣  Testing L-System Generator...")
try:
    assert len(LSYSTEM_PRESETS) == 6, "Should have 6 L-system presets"
    ls_data = generate_lsystem_kolam("Koch Curve", iterations=3, step=8, angle=90)
    assert len(ls_data["strokes"]) > 0, "Should have strokes"
    assert ls_data["kolam_type"].startswith("lsystem_"), "Should be L-system type"
    print(f"   Generated Koch Curve with {len(ls_data['strokes'])} strokes")
    
    # Test another preset
    ls_data2 = generate_lsystem_kolam("Dragon Curve", iterations=4)
    assert len(ls_data2["strokes"]) > 0, "Dragon curve should have strokes"
    print(f"   Generated Dragon Curve with {len(ls_data2['strokes'])} strokes")
    print("   ✅ L-System Generator: OK")
except Exception as e:
    print(f"   ❌ L-System Generator: FAILED - {e}")
    sys.exit(1)

# Test 6: Pattern Morphing
print("\n6️⃣  Testing Pattern Morphing...")
try:
    data_a = generate_kolam(grid_size=(3, 3), pattern_type="sikku", spacing=20, seed=1)
    data_b = generate_kolam(grid_size=(3, 3), pattern_type="pulli", spacing=20, seed=2)
    
    # Test at different t values
    for t in [0.0, 0.5, 1.0]:
        morphed = morph_patterns(data_a, data_b, t)
        assert "strokes" in morphed, "Morphed should have strokes"
        assert "dots" in morphed, "Morphed should have dots"
        assert morphed["kolam_type"] == "morphed", "Should be morphed type"
        print(f"   Morphed at t={t:.1f}: {len(morphed['strokes'])} strokes, {len(morphed['dots'])} dots")
    
    print("   ✅ Pattern Morphing: OK")
except Exception as e:
    print(f"   ❌ Pattern Morphing: FAILED - {e}")
    sys.exit(1)

# Test 7: Batch Export
print("\n7️⃣  Testing Batch Export...")
try:
    patterns = [
        generate_kolam(grid_size=(3, 3), pattern_type="sikku", spacing=20, seed=i)
        for i in range(3)
    ]
    zip_bytes = build_batch_zip(patterns, include_png=True, include_json=True, include_svg=False)
    assert len(zip_bytes) > 0, "ZIP should have content"
    assert zip_bytes[:2] == b'PK', "Should be valid ZIP file"
    print(f"   Generated ZIP with 3 patterns: {len(zip_bytes)} bytes")
    print("   ✅ Batch Export: OK")
except Exception as e:
    print(f"   ❌ Batch Export: FAILED - {e}")
    sys.exit(1)

# Test 8: Drawing Tutorial Mode
print("\n8️⃣  Testing Drawing Tutorial Mode...")
try:
    data = generate_kolam(grid_size=(4, 4), pattern_type="sikku", spacing=25, seed=7)
    steps = get_tutorial_steps(data)
    assert len(steps) > 0, "Should have tutorial steps"
    assert steps[0]["step"] == 0, "First step should be 0"
    assert "Place the dots" in steps[0]["title"], "First step should be about dots"
    assert len(steps) == len(data["strokes"]) + 1, "Should have n_strokes + 1 steps"
    print(f"   Generated {len(steps)} tutorial steps")
    print(f"   Step 0: {steps[0]['title']}")
    print(f"   Step 1: {steps[1]['title']}")
    print("   ✅ Drawing Tutorial Mode: OK")
except Exception as e:
    print(f"   ❌ Drawing Tutorial Mode: FAILED - {e}")
    sys.exit(1)

# Test 9: Statistics Dashboard
print("\n9️⃣  Testing Statistics Dashboard...")
try:
    data = generate_kolam(grid_size=(5, 5), pattern_type="pulli", spacing=24, seed=42)
    stats = compute_statistics(data)
    assert "n_dots" in stats, "Should have n_dots"
    assert "n_strokes" in stats, "Should have n_strokes"
    assert "stroke_lengths" in stats, "Should have stroke_lengths"
    assert "total_path_length" in stats, "Should have total_path_length"
    assert "bounding_box" in stats, "Should have bounding_box"
    print(f"   Statistics computed:")
    print(f"     Dots: {stats['n_dots']}")
    print(f"     Strokes: {stats['n_strokes']}")
    print(f"     Total path: {stats['total_path_length']:.1f} px")
    print(f"     Avg stroke: {stats['avg_stroke_length']:.1f} px")
    print(f"     Avg NN dist: {stats['avg_nn_dist']:.1f} px")
    print("   ✅ Statistics Dashboard: OK")
except Exception as e:
    print(f"   ❌ Statistics Dashboard: FAILED - {e}")
    sys.exit(1)

# Test 10: Random Pattern Explorer
print("\n🔟 Testing Random Pattern Explorer...")
try:
    random_patterns = generate_random_batch(n=5, seed_offset=100)
    assert len(random_patterns) == 5, "Should generate 5 patterns"
    for i, p in enumerate(random_patterns):
        assert "dots" in p, "Pattern should have dots"
        assert "strokes" in p, "Pattern should have strokes"
        assert "kolam_type" in p, "Pattern should have type"
        print(f"   Pattern {i+1}: {p['kolam_type']}, {p['dot_grid']}, "
              f"{len(p['strokes'])} strokes")
    print("   ✅ Random Pattern Explorer: OK")
except Exception as e:
    print(f"   ❌ Random Pattern Explorer: FAILED - {e}")
    sys.exit(1)

# Final summary
print("\n" + "=" * 70)
print("🎉 ALL TESTS PASSED!")
print("=" * 70)
print("\n✅ All 10 features are working correctly!")
print("\nYou can now run the app with:")
print("   streamlit run app.py")
print("\n" + "=" * 70)
