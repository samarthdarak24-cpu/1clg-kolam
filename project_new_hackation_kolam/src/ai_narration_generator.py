"""
🎙️ AI Kolam Narration & Script Generator
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Generates descriptive tutorial scripts using OpenAI/Anthropic models (or robust
offline fallbacks) and synthesizes high-quality speech voiceovers for the drawing steps.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""

import os
import json
from pathlib import Path
from typing import Dict, List, Any, Optional

class NarrationGenerator:
    def __init__(self):
        self.openai_key = os.getenv('OPENAI_API_KEY')
        self.anthropic_key = os.getenv('ANTHROPIC_API_KEY')
        
    def generate_tutorial_script(
        self,
        kolam_metadata: Dict[str, Any],
        steps_count: int
    ) -> List[str]:
        """
        Generate narration script for each drawing step
        """
        title = kolam_metadata.get('title', 'Kolam Pattern').replace('_', ' ').title()
        pattern_type = kolam_metadata.get('pattern_type', 'Pulli Kolam').replace('_', ' ').title()
        difficulty = kolam_metadata.get('difficulty', {}).get('level', 'Intermediate') if isinstance(kolam_metadata.get('difficulty'), dict) else kolam_metadata.get('difficulty', 'Medium')
        grid = kolam_metadata.get('dot_grid', '7x7')
        
        # Try calling OpenAI API if key exists
        if self.openai_key:
            try:
                from openai import OpenAI
                client = OpenAI(api_key=self.openai_key)
                
                prompt = f"""
Generate an engaging, instructional narration script for drawing a traditional {pattern_type} Kolam called '{title}'.

Kolam Properties:
- Difficulty Level: {difficulty}
- Grid Layout: {grid}
- Number of Strokes/Steps to Draw: {steps_count}

Create a friendly, encouraging, and clear voiceover explanation for each of the {steps_count} steps.
Each step narration must be 1 to 2 short sentences.
Format the output EXACTLY as a JSON array of strings containing exactly {steps_count} items.
Example output format:
{{
  "narrations": [
    "Start by placing the dot grid foundation...",
    "Connect the first loop through..."
  ]
}}
"""
                response = client.chat.completions.create(
                    model="gpt-4o-mini",
                    messages=[
                        {"role": "system", "content": "You are an expert, friendly Indian Kolam instructor who explains the drawing process clearly to beginners."},
                        {"role": "user", "content": prompt}
                    ],
                    response_format={"type": "json_object"}
                )
                
                res_data = json.loads(response.choices[0].message.content)
                narrations = res_data.get('narrations', [])
                if len(narrations) == steps_count:
                    return narrations
            except Exception as e:
                print(f"OpenAI script generation failed, using premium offline script generator: {e}")
                
        # Robust Offline rule-based narration generation as fallback
        return self._generate_offline_script(title, pattern_type, grid, steps_count)

    def _generate_offline_script(
        self, 
        title: str, 
        pattern_type: str, 
        grid: str, 
        steps_count: int
    ) -> List[str]:
        """Highly structured, beautiful offline fallback scripts tailored to the steps"""
        narrations = []
        
        # Step 1: dot grid
        narrations.append(
            f"Let's begin drawing the beautiful {title}. First, place a neat and even {grid} grid of dots as your anchor framework."
        )
        
        if steps_count <= 2:
            if steps_count == 2:
                narrations.append("Now, gracefully draw the continuous line linking all the outer dots to complete this wonderful design!")
            return narrations[:steps_count]
            
        # Middle steps: progressive drawing curves
        mid_templates = [
            "Start from the inner core, drawing a smooth, symmetric loop connecting the central dots.",
            "Carefully wrap the line around the next set of dots, maintaining an even, rhythmic flow.",
            "Draw a elegant outward-curving loop to expand the pattern towards the left side.",
            "Mirror the previous loop on the right side to maintain the traditional bilateral symmetry.",
            "Gracefully extend the pattern upwards, creating a delicate pinnacle loop around the top dots.",
            "Now draw a sweeping downward curve, grounding the design securely at the bottom grid dots.",
            "Add the intricate interlocking loops at the diagonal corners, weaving the lines in and out.",
            "Connect the outer border lines, creating a protective envelope around the inner grid.",
            "Refine the current stroke, making sure it curves seamlessly into the previous lines."
        ]
        
        for idx in range(1, steps_count - 1):
            t_idx = (idx - 1) % len(mid_templates)
            narrations.append(f"Step {idx + 1}. {mid_templates[t_idx]}")
            
        # Final step
        narrations.append(
            f"Lastly, complete the final connection. Look at the magnificent {pattern_type} pattern you have successfully drawn! Fantastic job!"
        )
        
        # Adjust size to match steps_count
        while len(narrations) < steps_count:
            narrations.append("Continue tracing the next line carefully around the dots to complete this segment.")
        return narrations[:steps_count]

    def text_to_speech(self, text: str, output_path: Path) -> bool:
        """Convert script text into high-quality speech audio"""
        if not self.openai_key:
            return False
            
        try:
            from openai import OpenAI
            client = OpenAI(api_key=self.openai_key)
            
            response = client.audio.speech.create(
                model="tts-1",
                voice="nova",  # nova, alloy, echo, onyx, shimmer
                input=text
            )
            
            # Save audio stream to output file
            response.stream_to_file(str(output_path))
            return True
        except Exception as e:
            print(f"OpenAI text-to-speech failed: {e}")
            return False

    def generate_full_tutorial_audio(
        self, 
        narrations: List[str], 
        output_dir: str
    ) -> Optional[str]:
        """
        Synthesize speech for each step, merge them with silence spacing,
        and output a final single audio voiceover file.
        """
        if not self.openai_key:
            return None
            
        out_path = Path(output_dir)
        out_path.mkdir(parents=True, exist_ok=True)
        
        audio_files = []
        try:
            # Generate voice file for each step
            for idx, text in enumerate(narrations):
                step_audio = out_path / f"voice_step_{idx+1}.mp3"
                success = self.text_to_speech(text, step_audio)
                if success:
                    audio_files.append(step_audio)
                    
                    # Add a 1.5-second silent pause between steps to match drawing time
                    pause_audio = out_path / f"pause_{idx+1}.mp3"
                    self._generate_silence(pause_audio, duration=1.5)
                    audio_files.append(pause_audio)
            
            if not audio_files:
                return None
                
            # Combine all voice clips into a single file
            combined_voice_path = out_path / "full_narration.mp3"
            success_mix = self._combine_audio_files(audio_files, combined_voice_path)
            
            # Cleanup step files
            for file in audio_files:
                try:
                    file.unlink()
                except:
                    pass
                    
            return str(combined_voice_path.absolute()) if success_mix else None
            
        except Exception as e:
            print(f"Failed to generate tutorial audio: {e}")
            return None

    def _generate_silence(self, output_path: Path, duration: float):
        """Generate silent audio segment using pydub if available, otherwise shell fallback"""
        try:
            from pydub import AudioSegment
            silence = AudioSegment.silent(duration=int(duration * 1000))
            silence.export(str(output_path), format="mp3")
        except Exception:
            # Fallback: Use FFmpeg CLI to generate a silent mp3 file
            cmd = [
                'ffmpeg', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=mono',
                '-t', str(duration), '-q:a', '9', str(output_path)
            ]
            try:
                subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
            except:
                pass

    def _combine_audio_files(self, audio_files: List[Path], output_path: Path) -> bool:
        """Combine multiple audio files into a single file"""
        try:
            from pydub import AudioSegment
            combined = AudioSegment.empty()
            for file in audio_files:
                if file.exists():
                    sound = AudioSegment.from_mp3(str(file))
                    combined += sound
            combined.export(str(output_path), format="mp3")
            return True
        except Exception:
            # Fallback: Use FFmpeg concat protocol via command line
            try:
                # Write file paths to list file for ffmpeg
                list_file_path = output_path.parent / "audio_list.txt"
                with open(list_file_path, "w") as f:
                    for file in audio_files:
                        if file.exists():
                            f.write(f"file '{file.absolute()}'\n")
                            
                cmd = [
                    'ffmpeg', '-y', '-f', 'concat', '-safe', '0',
                    '-i', str(list_file_path), '-c', 'copy', str(output_path)
                ]
                subprocess.run(cmd, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
                
                try:
                    list_file_path.unlink()
                except:
                    pass
                return output_path.exists()
            except Exception as e:
                print(f"Failed to combine audio files with FFmpeg CLI: {e}")
                return False
