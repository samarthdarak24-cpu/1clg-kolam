"""
🎬 CLI Wrapper for Kolam Video Generation
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Enables MERN backend to spawn Python subprocesses to render videos synchronously
or asynchronously, reading progress updates directly from stdout.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""

import os
import sys
import json
import argparse
from pathlib import Path

# Add src to python path
sys.path.append(str(Path(__file__).parent.absolute()))

from src.video_generator import KolamVideoGenerator
from src.ai_narration_generator import NarrationGenerator
from src.generator_v2 import generate_kolam as generate_kolam_v2
from src.features import COLOR_THEMES

def main():
    parser = argparse.ArgumentParser(description="Render Kolam step-by-step videos.")
    parser.add_argument("--pattern_file", type=str, required=True, help="Path to JSON file containing pattern data")
    parser.add_argument("--style", type=str, default="tutorial", choices=["tutorial", "timelapse", "showcase"])
    parser.add_argument("--speed", type=float, default=1.0)
    parser.add_argument("--theme", type=str, default="Classic Blue")
    parser.add_argument("--preset", type=str, default="instagram_reel")
    parser.add_argument("--music", type=str, default="false", choices=["true", "false"])
    parser.add_argument("--voiceover", type=str, default="false", choices=["true", "false"])
    parser.add_argument("--output_dir", type=str, default="outputs/videos")
    
    args = parser.parse_args()
    
    print(f"PROGRESS: 5 - Starting video generation process...", flush=True)
    
    # Load pattern data
    try:
        with open(args.pattern_file, 'r') as f:
            pattern_data = json.load(f)
    except Exception as e:
        print(f"ERROR: Failed to read pattern file: {e}", file=sys.stderr, flush=True)
        sys.exit(1)
        
    # Resolve color theme
    theme_data = COLOR_THEMES.get(args.theme, COLOR_THEMES["Classic Blue"])
    
    # Resolve audio options
    add_music = args.music == "true"
    add_voice = args.voiceover == "true"
    
    music_file = None
    voice_file = None
    
    # Generate background music procedurally if requested
    if add_music:
        print(f"PROGRESS: 40 - Generating calming synth instrumental track...", flush=True)
        try:
            # We import and call the procedural synth generator here
            import math, struct, tempfile
            from src.video_generator import generate_ambient_synth_track
            
            strokes = pattern_data.get('strokes', [])
            duration_est = max(10, int(len(strokes) * (1.5 / args.speed) + 8))
            music_file = generate_ambient_synth_track(duration_est)
        except Exception as e:
            print(f"WARNING: Procedural synth audio generation failed: {e}", file=sys.stderr, flush=True)
            add_music = False
            
    # Generate AI Voiceover narration if requested
    if add_voice:
        print(f"PROGRESS: 50 - AI generating voiceover tutorial script...", flush=True)
        try:
            narrator = NarrationGenerator()
            strokes = pattern_data.get('strokes', [])
            script = narrator.generate_tutorial_script(pattern_data, len(strokes))
            
            print(f"PROGRESS: 60 - Synthesizing script to voiceovers (TTS)...", flush=True)
            import tempfile
            import shutil
            with tempfile.TemporaryDirectory() as tdir:
                voice_path = narrator.generate_full_tutorial_audio(script, tdir)
                if voice_path and os.path.exists(voice_path):
                    # Copy to persistent location
                    perm_temp = tempfile.NamedTemporaryFile(suffix=".mp3", delete=False)
                    perm_temp.close()
                    shutil.copy(voice_path, perm_temp.name)
                    voice_file = perm_temp.name
                else:
                    print(f"WARNING: Narration audio synthesizer returned empty output", file=sys.stderr, flush=True)
                    add_voice = False
        except Exception as e:
            print(f"WARNING: AI voiceover synthesis failed: {e}", file=sys.stderr, flush=True)
            add_voice = False
            
    # Video compilation options
    options = {
        'video_style': args.style,
        'resolution_preset': args.preset,
        'speed': args.speed,
        'add_annotations': args.style == 'tutorial',
        'brush_effect': 'glowing_tip',
        'theme': theme_data,
        'add_music': add_music,
        'music_file': music_file,
        'add_voiceover': add_voice,
        'voiceover_file': voice_file
    }
    
    # Progress callback wrapper
    def progress_callback(percentage: int, message: str):
        # Translate range 0-100 to progress range 15-95
        mapped_pct = int(15 + (percentage * 0.8))
        print(f"PROGRESS: {mapped_pct} - {message}", flush=True)
        
    print(f"PROGRESS: 15 - Initializing video render pipeline...", flush=True)
    
    try:
        generator = KolamVideoGenerator(output_dir=args.output_dir)
        video_path = generator.generate_drawing_animation(
            pattern_data,
            options,
            progress_callback=progress_callback
        )
        
        # Cleanup temporary audio files
        if music_file:
            try: os.unlink(music_file)
            except: pass
        if voice_file:
            try: os.unlink(voice_file)
            except: pass
            
        if video_path and os.path.exists(video_path):
            print(f"PROGRESS: 100 - Video successfully created!", flush=True)
            print(f"RESULT: {video_path}", flush=True)
            sys.exit(0)
        else:
            print(f"ERROR: Video compilation finished but file was not created", file=sys.stderr, flush=True)
            sys.exit(1)
            
    except Exception as e:
        print(f"ERROR: Subprocess crash: {e}", file=sys.stderr, flush=True)
        import traceback
        traceback.print_exc()
        sys.exit(1)

if __name__ == "__main__":
    main()
