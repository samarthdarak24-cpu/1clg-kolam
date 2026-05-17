import os
import sys
import json
import traceback
from pathlib import Path

# Add project root to python path
project_dir = Path(r"c:\Users\darak\Downloads\project_new_hackation_kolam (2)\project_new_hackation_kolam")
sys.path.append(str(project_dir))

try:
    print("Step 1: Importing modules...")
    from src.video_generator import KolamVideoGenerator
    from src.ai_narration_generator import NarrationGenerator
    from src.generator_v2 import generate_kolam as generate_kolam_v2
    print("Modules imported successfully!")
    
    print("\nStep 2: Generating mock pattern...")
    pattern = generate_kolam_v2(
        grid_size=(4, 4),
        pattern_type="pulli",
        spacing=28,
        seed=42
    )
    print(f"Pattern generated with {len(pattern.get('strokes', []))} strokes and {len(pattern.get('dots', []))} dots.")
    
    print("\nStep 3: Creating video generator instance...")
    generator = KolamVideoGenerator(output_dir=str(project_dir / "outputs" / "videos"))
    print("Instance created!")
    
    print("\nStep 4: Running animation render...")
    options = {
        'video_style': 'tutorial',
        'resolution_preset': 'instagram_reel',
        'speed': 1.5,
        'add_annotations': True,
        'brush_effect': 'glowing_tip',
        'theme': {
            'stroke': '#0a6cf1',
            'bg': '#ffffff',
            'dot': '#333333'
        },
        'add_music': True,
        'music_file': None,
        'add_voiceover': False,
        'voiceover_file': None
    }
    
    # We will trigger the synth music creation procedurally here
    from src.video_generator import generate_ambient_synth_track
    duration_est = max(10, int(len(pattern.get('strokes', [])) * (1.5 / 1.5) + 8))
    print(f"Generating synth music (duration {duration_est}s)...")
    music_path = generate_ambient_synth_track(duration_est)
    print(f"Synth music generated at: {music_path}")
    options['music_file'] = music_path
    
    def progress_cb(pct, msg):
        print(f"Progress: {pct}% - {msg}")
        
    out_file = generator.generate_drawing_animation(
        pattern,
        options,
        progress_callback=progress_cb
    )
    
    # Cleanup synth
    if music_path:
        try: os.unlink(music_path)
        except: pass
        
    if out_file:
        print(f"\nSUCCESS: Video generated at {out_file}")
    else:
        print("\nFAILURE: Generator returned None")
        
except Exception as e:
    print(f"\nCRASH OCCURRED: {e}")
    traceback.print_exc()
