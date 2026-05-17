"""
🎬 AI Kolam Tutorial Video Generator Module
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Converts step-by-step Kolam patterns into beautiful high-quality animated videos.
Supports multiple styles, speed settings, annotations, intro/outro cards,
and robust audio synchronization.
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
"""

import os
import cv2
import math
import time
import tempfile
import subprocess
import numpy as np
from pathlib import Path
from typing import Dict, List, Tuple, Any, Optional
from PIL import Image, ImageDraw, ImageFont, ImageFilter

class KolamVideoGenerator:
    def __init__(self, output_dir: str = "outputs/videos"):
        self.output_dir = Path(output_dir)
        self.output_dir.mkdir(parents=True, exist_ok=True)
        
        # Default presets
        self.PRESETS = {
            'instagram_reel': {'width': 1080, 'height': 1920, 'fps': 30, 'duration_max': 90},
            'youtube_short':  {'width': 1080, 'height': 1920, 'fps': 30, 'duration_max': 60},
            'tiktok':         {'width': 1080, 'height': 1920, 'fps': 30, 'duration_max': 60},
            'youtube_tutorial': {'width': 1920, 'height': 1080, 'fps': 30, 'duration_max': None}
        }
        
    def generate_drawing_animation(
        self,
        kolam_data: Dict[str, Any],
        options: Dict[str, Any],
        progress_callback = None
    ) -> Optional[str]:
        """
        Generate a video of the kolam being drawn step-by-step
        """
        try:
            if progress_callback:
                progress_callback(5, "Initializing video settings...")
                
            # Resolution settings
            preset_name = options.get('resolution_preset', 'instagram_reel')
            preset = self.PRESETS.get(preset_name, self.PRESETS['instagram_reel'])
            width = preset['width']
            height = preset['height']
            fps = preset['fps']
            
            # Stylistic Settings
            video_style = options.get('video_style', 'tutorial') # tutorial, timelapse, showcase
            speed_factor = float(options.get('speed', 1.0))
            add_annotations = options.get('add_annotations', True)
            
            # Color Theme
            theme = options.get('theme', {
                'stroke': '#0a6cf1',
                'bg': '#ffffff',
                'dot': '#333333'
            })
            bg_hex = theme.get('bg', '#ffffff')
            stroke_hex = theme.get('stroke', '#0a6cf1')
            dot_hex = theme.get('dot', '#333333')
            
            bg_color = self._hex_to_bgr(bg_hex)
            stroke_color = self._hex_to_bgr(stroke_hex)
            dot_color = self._hex_to_bgr(dot_hex)
            
            # Parse dots and strokes
            dots = kolam_data.get('dots', [])
            strokes = kolam_data.get('strokes', [])
            
            if not strokes:
                # Fallback to general features
                strokes = kolam_data.get('features', {}).get('strokes', [])
                dots = kolam_data.get('features', {}).get('dots', [])
                
            if not strokes:
                return None
                
            # Scale coordinates to fit into the video canvas (leave 15% margins)
            scaled_dots, scaled_strokes = self._scale_coordinates(dots, strokes, width, height)
            
            if progress_callback:
                progress_callback(15, "Rendering intro card...")
                
            # Step 1: Generate Intro Card (2 seconds)
            intro_frames = self._create_intro_card(kolam_data, width, height, fps, theme, video_style)
            
            if progress_callback:
                progress_callback(25, "Animating drawing process...")
                
            # Step 2: Animate drawing stroke-by-stroke
            drawing_frames = self._animate_drawing(
                scaled_dots,
                scaled_strokes,
                width,
                height,
                fps,
                speed_factor,
                bg_color,
                stroke_color,
                dot_color,
                video_style,
                add_annotations,
                options.get('brush_effect', 'glowing_tip')
            )
            
            if progress_callback:
                progress_callback(75, "Rendering outro card...")
                
            # Step 3: Generate Outro Card (2 seconds)
            outro_frames = self._create_outro_card(kolam_data, width, height, fps, theme, video_style)
            
            # Combine all frames
            if progress_callback:
                progress_callback(80, "Merging and encoding video frames...")
                
            all_frames = []
            all_frames.extend(intro_frames)
            
            # Smooth transition between Intro and drawing (cross-dissolve over 15 frames)
            if len(drawing_frames) > 0:
                blended_intro_start = self._cross_dissolve(intro_frames[-15:], drawing_frames[:15])
                all_frames = all_frames[:-15] + blended_intro_start + drawing_frames[15:]
            else:
                all_frames.extend(drawing_frames)
                
            # Smooth transition between drawing and Outro
            if len(outro_frames) > 0 and len(drawing_frames) > 15:
                blended_draw_end = self._cross_dissolve(all_frames[-15:], outro_frames[:15])
                all_frames = all_frames[:-15] + blended_draw_end + outro_frames[15:]
            else:
                all_frames.extend(outro_frames)
            
            # Write temporary video file
            temp_vid = tempfile.NamedTemporaryFile(suffix=".mp4", delete=False)
            temp_vid.close()
            temp_vid_path = Path(temp_vid.name)
            
            if progress_callback:
                progress_callback(90, "Writing MP4 video file...")
                
            self._write_video_writer(all_frames, temp_vid_path, width, height, fps)
            
            # Step 4: Handle Audio Synchronization (Voiceover or Background Music)
            output_filename = f"kolam_tutorial_{int(time.time())}.mp4"
            final_output_path = self.output_dir / output_filename
            
            if progress_callback:
                progress_callback(95, "Syncing audio narration and background tracks...")
                
            if options.get('add_music') or options.get('add_voiceover'):
                self._add_audio_ffmpeg(temp_vid_path, final_output_path, options, len(all_frames) / fps)
                # Cleanup temp file
                try:
                    temp_vid_path.unlink()
                except:
                    pass
            else:
                # Just rename
                if final_output_path.exists():
                    final_output_path.unlink()
                temp_vid_path.rename(final_output_path)
                
            if progress_callback:
                progress_callback(100, "Video generated successfully!")
                
            return str(final_output_path.absolute())
            
        except Exception as e:
            print(f"Error in generate_drawing_animation: {e}")
            import traceback
            traceback.print_exc()
            return None
            
    def _hex_to_bgr(self, hex_str: str) -> Tuple[int, int, int]:
        """Convert hex code (e.g. #FF0000) to BGR tuple for OpenCV"""
        hex_str = hex_str.lstrip('#')
        if len(hex_str) == 3:
            hex_str = ''.join([c*2 for c in hex_str])
        r = int(hex_str[0:2], 16)
        g = int(hex_str[2:4], 16)
        b = int(hex_str[4:6], 16)
        return (b, g, r)

    def _scale_coordinates(
        self, 
        dots: List[Tuple[float, float]], 
        strokes: List[Dict[str, Any]], 
        width: int, 
        height: int
    ) -> Tuple[List[Tuple[int, int]], List[List[Tuple[int, int]]]]:
        """Scales and centers coordinates to fit inside the canvas gracefully"""
        all_pts = []
        for s in strokes:
            all_pts.extend(s.get('points', []))
        all_pts.extend(dots)
        
        if not all_pts:
            return [], []
            
        xs = [p[0] for p in all_pts]
        ys = [p[1] for p in all_pts]
        
        min_x, max_x = min(xs), max(xs)
        min_y, max_y = min(ys), max(ys)
        
        box_w = max_x - min_x
        box_h = max_y - min_y
        
        if box_w == 0: box_w = 1
        if box_h == 0: box_h = 1
        
        # Target size leaves 15% padding on left/right and 25% padding on top/bottom for text overlays
        target_w = width * 0.82
        target_h = height * 0.65
        
        scale = min(target_w / box_w, target_h / box_h)
        
        # Calculate offsets to center the design
        offset_x = (width - (box_w * scale)) / 2 - (min_x * scale)
        offset_y = (height - (box_h * scale)) / 2 - (min_y * scale) + (height * 0.05) # shift down slightly
        
        scaled_dots = []
        for d in dots:
            scaled_dots.append((int(d[0] * scale + offset_x), int(d[1] * scale + offset_y)))
            
        scaled_strokes = []
        for s in strokes:
            pts = s.get('points', [])
            scaled_pts = []
            for p in pts:
                scaled_pts.append((int(p[0] * scale + offset_x), int(p[1] * scale + offset_y)))
            if len(scaled_pts) >= 2:
                scaled_strokes.append(scaled_pts)
                
        return scaled_dots, scaled_strokes

    def _create_intro_card(
        self, 
        metadata: Dict[str, Any], 
        width: int, 
        height: int, 
        fps: int, 
        theme: Dict[str, str],
        style: str
    ) -> List[np.ndarray]:
        """Create elegant intro card with smooth animated text fade-in"""
        frames = []
        duration_frames = fps * 2  # 2 seconds
        
        bg_hex = theme.get('bg', '#ffffff')
        stroke_hex = theme.get('stroke', '#0a6cf1')
        
        bg_color = self._hex_to_bgr(bg_hex)
        stroke_color = self._hex_to_bgr(stroke_hex)
        
        title = metadata.get('title', metadata.get('kolam_type', 'Peacock Kolam')).replace('_', ' ').title()
        difficulty = metadata.get('difficulty', {}).get('level', 'Intermediate') if isinstance(metadata.get('difficulty'), dict) else metadata.get('difficulty', 'Medium')
        grid = metadata.get('dot_grid', '7x7 Grid')
        pattern = metadata.get('kolam_type', 'Pulli Kolam').replace('_', ' ').title()
        
        # Make beautiful background canvas
        canvas = np.full((height, width, 3), bg_color, dtype=np.uint8)
        
        # Add decorative borders
        cv2.rectangle(canvas, (40, 40), (width - 40, height - 40), stroke_color, 2)
        cv2.rectangle(canvas, (46, 46), (width - 46, height - 46), stroke_color, 1)
        
        # Load custom fonts
        title_font = self._get_font(80, bold=True)
        meta_font = self._get_font(38, bold=False)
        tag_font = self._get_font(32, bold=True)
        
        for f in range(duration_frames):
            frame = canvas.copy()
            pil_img = Image.fromarray(frame)
            draw = ImageDraw.Draw(pil_img)
            
            # Animate opacity based on current frame (fade-in)
            alpha = min(1.0, f / (fps * 0.8)) # 0.8 seconds fade-in
            text_color = (80, 80, 80)
            primary_text_color = (
                int(stroke_color[2] * alpha + bg_color[2] * (1-alpha)),
                int(stroke_color[1] * alpha + bg_color[1] * (1-alpha)),
                int(stroke_color[0] * alpha + bg_color[0] * (1-alpha))
            )
            sub_text_color = (
                int(text_color[0] * alpha + bg_color[2] * (1-alpha)),
                int(text_color[1] * alpha + bg_color[1] * (1-alpha)),
                int(text_color[2] * alpha + bg_color[0] * (1-alpha))
            )
            
            # Draw Title
            title_bbox = draw.textbbox((0, 0), title, font=title_font)
            title_w = title_bbox[2] - title_bbox[0]
            draw.text(
                ((width - title_w) // 2, height // 3), 
                title, 
                fill=primary_text_color, 
                font=title_font
            )
            
            # Draw Sub-title separator line
            line_w = int(width * 0.4 * alpha)
            if line_w > 0:
                draw.line(
                    ((width - line_w) // 2, height // 3 + 120, (width + line_w) // 2, height // 3 + 120),
                    fill=primary_text_color,
                    width=3
                )
                
            # Draw Metadata tags
            tags = [
                f"Grid: {grid}",
                f"Difficulty: {difficulty}",
                f"Pattern: {pattern}"
            ]
            
            y_pos = height // 2 + 50
            for tag in tags:
                tag_bbox = draw.textbbox((0, 0), tag, font=meta_font)
                tag_w = tag_bbox[2] - tag_bbox[0]
                draw.text(
                    ((width - tag_w) // 2, y_pos),
                    tag,
                    fill=sub_text_color,
                    font=meta_font
                )
                y_pos += 70
                
            # Tutorial Showcase tag at bottom
            showcase_text = "AI KOLAM STUDIO TUTORIAL"
            showcase_bbox = draw.textbbox((0, 0), showcase_text, font=tag_font)
            showcase_w = showcase_bbox[2] - showcase_bbox[0]
            draw.text(
                ((width - showcase_w) // 2, height - 120),
                showcase_text,
                fill=primary_text_color,
                font=tag_font
            )
            
            frames.append(np.array(pil_img))
            
        return frames

    def _create_outro_card(
        self, 
        metadata: Dict[str, Any], 
        width: int, 
        height: int, 
        fps: int, 
        theme: Dict[str, str],
        style: str
    ) -> List[np.ndarray]:
        """Create high-end outro card with completion message and credits"""
        frames = []
        duration_frames = fps * 2
        
        bg_hex = theme.get('bg', '#ffffff')
        stroke_hex = theme.get('stroke', '#0a6cf1')
        
        bg_color = self._hex_to_bgr(bg_hex)
        stroke_color = self._hex_to_bgr(stroke_hex)
        
        canvas = np.full((height, width, 3), bg_color, dtype=np.uint8)
        
        cv2.rectangle(canvas, (40, 40), (width - 40, height - 40), stroke_color, 2)
        cv2.rectangle(canvas, (46, 46), (width - 46, height - 46), stroke_color, 1)
        
        msg_font = self._get_font(68, bold=True)
        sub_font = self._get_font(38, bold=False)
        credit_font = self._get_font(30, bold=True)
        
        for f in range(duration_frames):
            frame = canvas.copy()
            pil_img = Image.fromarray(frame)
            draw = ImageDraw.Draw(pil_img)
            
            # Animate fade-in
            alpha = min(1.0, f / (fps * 0.8))
            text_color = (80, 80, 80)
            primary_text_color = (
                int(stroke_color[2] * alpha + bg_color[2] * (1-alpha)),
                int(stroke_color[1] * alpha + bg_color[1] * (1-alpha)),
                int(stroke_color[0] * alpha + bg_color[0] * (1-alpha))
            )
            sub_text_color = (
                int(text_color[0] * alpha + bg_color[2] * (1-alpha)),
                int(text_color[1] * alpha + bg_color[1] * (1-alpha)),
                int(text_color[2] * alpha + bg_color[0] * (1-alpha))
            )
            
            # Draw primary completion message
            text = "Tutorial Complete!"
            bbox = draw.textbbox((0, 0), text, font=msg_font)
            w = bbox[2] - bbox[0]
            draw.text(
                ((width - w) // 2, height // 3 + 50),
                text,
                fill=primary_text_color,
                font=msg_font
            )
            
            # Decorative stars or checkmarks
            star_text = "✨ 🌟 ✨"
            star_bbox = draw.textbbox((0, 0), star_text, font=msg_font)
            star_w = star_bbox[2] - star_bbox[0]
            draw.text(
                ((width - star_w) // 2, height // 3 - 80),
                star_text,
                fill=primary_text_color,
                font=msg_font
            )
            
            # Subtext
            subtext = "Hope you enjoyed learning this pattern."
            sub_bbox = draw.textbbox((0, 0), subtext, font=sub_font)
            sub_w = sub_bbox[2] - sub_bbox[0]
            draw.text(
                ((width - sub_w) // 2, height // 2 + 50),
                subtext,
                fill=sub_text_color,
                font=sub_font
            )
            
            # Credits
            credit = "CREATED WITH KOLAM AI STUDIO"
            credit_bbox = draw.textbbox((0, 0), credit, font=credit_font)
            credit_w = credit_bbox[2] - credit_bbox[0]
            draw.text(
                ((width - credit_w) // 2, height - 150),
                credit,
                fill=primary_text_color,
                font=credit_font
            )
            
            frames.append(np.array(pil_img))
            
        return frames

    def _animate_drawing(
        self,
        dots: List[Tuple[int, int]],
        strokes: List[List[Tuple[int, int]]],
        width: int,
        height: int,
        fps: int,
        speed_factor: float,
        bg_color: Tuple[int, int, int],
        stroke_color: Tuple[int, int, int],
        dot_color: Tuple[int, int, int],
        video_style: str,
        add_annotations: bool,
        brush_effect: str
    ) -> List[np.ndarray]:
        """Animate the step-by-step drawing of strokes, including brush glow and overlay annotations"""
        frames = []
        
        # Calculate how many frames to dedicate to drawing the design
        # The base is ~1.5 seconds per stroke, adjusted by speed factor
        base_frames_per_stroke = int(fps * 1.5 / speed_factor)
        base_frames_per_stroke = max(15, base_frames_per_stroke)
        
        # Blank canvas starting point
        canvas = np.full((height, width, 3), bg_color, dtype=np.uint8)
        
        # Draw grid dots first (they form the background of a Pulli/Sikku Kolam)
        for pt in dots:
            cv2.circle(canvas, pt, 6, dot_color, -1, lineType=cv2.LINE_AA)
            cv2.circle(canvas, pt, 7, (200, 200, 200), 1, lineType=cv2.LINE_AA)
            
        # Accumulated drawing state
        drawn_canvas = canvas.copy()
        
        # Fonts
        step_font = self._get_font(42, bold=True)
        help_font = self._get_font(28, bold=False)
        
        total_strokes = len(strokes)
        
        for idx, stroke in enumerate(strokes):
            # Animate drawing this single stroke segment by segment
            num_points = len(stroke)
            
            # Determine frames for this specific stroke (longer strokes get slightly more frames)
            stroke_frames = int(base_frames_per_stroke * (1.0 + (num_points / 30.0)))
            stroke_frames = max(10, stroke_frames)
            
            for f in range(stroke_frames):
                # How much of the stroke is drawn?
                progress = f / (stroke_frames - 1) if stroke_frames > 1 else 1.0
                pts_to_draw = int(num_points * progress)
                pts_to_draw = max(2, min(pts_to_draw, num_points))
                
                # Base frame starts with what is already fully drawn
                frame = drawn_canvas.copy()
                
                # Draw the progressive part of the current stroke
                current_points = np.array(stroke[:pts_to_draw], dtype=np.int32)
                if len(current_points) >= 2:
                    cv2.polylines(frame, [current_points], False, stroke_color, 4, lineType=cv2.LINE_AA)
                    
                    # Highlight the active drawing head (brush tip effect)
                    if brush_effect == 'glowing_tip':
                        tip = stroke[pts_to_draw - 1]
                        # Draw multiple outer glowing circles
                        cv2.circle(frame, tip, 12, (180, 220, 255), -1, lineType=cv2.LINE_AA)
                        cv2.circle(frame, tip, 6, stroke_color, -1, lineType=cv2.LINE_AA)
                        cv2.circle(frame, tip, 2, (255, 255, 255), -1, lineType=cv2.LINE_AA)
                        
                # Add step annotations (top header, overlays) if requested
                if add_annotations and video_style == 'tutorial':
                    pil_img = Image.fromarray(frame)
                    draw = ImageDraw.Draw(pil_img)
                    
                    # Step Badge
                    step_text = f"STEP {idx + 1} OF {total_strokes}"
                    badge_w, badge_h = 280, 70
                    badge_x, badge_y = 50, 60
                    
                    draw.rounded_rectangle(
                        [(badge_x, badge_y), (badge_x + badge_w, badge_y + badge_h)],
                        radius=12,
                        fill=(stroke_color[2], stroke_color[1], stroke_color[0])
                    )
                    
                    # Draw white text centered in badge
                    text_bbox = draw.textbbox((0, 0), step_text, font=step_font)
                    tw = text_bbox[2] - text_bbox[0]
                    th = text_bbox[3] - text_bbox[1]
                    draw.text(
                        (badge_x + (badge_w - tw) // 2, badge_y + (badge_h - th) // 2 - 4),
                        step_text,
                        fill=(255, 255, 255),
                        font=step_font
                    )
                    
                    # Bottom instructional text box
                    box_w, box_h = width - 100, 120
                    box_x, box_y = 50, height - 180
                    draw.rounded_rectangle(
                        [(box_x, box_y), (box_x + box_w, box_y + box_h)],
                        radius=15,
                        fill=(245, 245, 250),
                        outline=(stroke_color[2], stroke_color[1], stroke_color[0]),
                        width=2
                    )
                    
                    desc = f"Draw stroke {idx+1} connecting dots sequentially..."
                    desc_bbox = draw.textbbox((0, 0), desc, font=help_font)
                    dw = desc_bbox[2] - desc_bbox[0]
                    dh = desc_bbox[3] - desc_bbox[1]
                    draw.text(
                        (box_x + (box_w - dw) // 2, box_y + (box_h - dh) // 2 - 2),
                        desc,
                        fill=(50, 50, 50),
                        font=help_font
                    )
                    
                    frame = np.array(pil_img)
                    
                frames.append(frame)
                
            # Once stroke is fully drawn, save it permanently to the background canvas
            cv2.polylines(drawn_canvas, [np.array(stroke, dtype=np.int32)], False, stroke_color, 4, lineType=cv2.LINE_AA)
            
        # Pad the final drawn design for a 1.5-second freeze frame so the viewer can admire the complete work
        final_still_frames = fps * 2
        for _ in range(final_still_frames):
            frame = drawn_canvas.copy()
            if add_annotations and video_style == 'tutorial':
                pil_img = Image.fromarray(frame)
                draw = ImageDraw.Draw(pil_img)
                
                # Bottom Completion Box
                box_w, box_h = width - 100, 120
                box_x, box_y = 50, height - 180
                draw.rounded_rectangle(
                    [(box_x, box_y), (box_x + box_w, box_y + box_h)],
                    radius=15,
                    fill=(240, 250, 240),
                    outline=(0, 180, 0),
                    width=2
                )
                
                complete_text = "✨ Entire Kolam Design Completed! ✨"
                complete_bbox = draw.textbbox((0, 0), complete_text, font=step_font)
                cw = complete_bbox[2] - complete_bbox[0]
                ch = complete_bbox[3] - complete_bbox[1]
                draw.text(
                    (box_x + (box_w - cw) // 2, box_y + (box_h - ch) // 2 - 2),
                    complete_text,
                    fill=(0, 100, 0),
                    font=step_font
                )
                
                frame = np.array(pil_img)
            frames.append(frame)
            
        return frames

    def _cross_dissolve(self, clip_a: List[np.ndarray], clip_b: List[np.ndarray]) -> List[np.ndarray]:
        """Perform professional cross-dissolve/morph transition between two frame lists"""
        blended = []
        n = min(len(clip_a), len(clip_b))
        
        for i in range(n):
            alpha = i / (n - 1) if n > 1 else 0.5
            blended_frame = cv2.addWeighted(clip_a[i], 1.0 - alpha, clip_b[i], alpha, 0.0)
            blended.append(blended_frame)
            
        return blended

    def _get_font(self, size: int, bold: bool = False) -> ImageFont.ImageFont:
        """Helper to safely fetch a TTF system font or fallback gracefully"""
        font_paths = []
        if os.name == 'nt':  # Windows
            font_paths = [
                "C:\\Windows\\Fonts\\segoeui.ttf",
                "C:\\Windows\\Fonts\\arial.ttf",
                "C:\\Windows\\Fonts\\micross.ttf"
            ]
            if bold:
                font_paths = [
                    "C:\\Windows\\Fonts\\segoeuib.ttf",
                    "C:\\Windows\\Fonts\\arialbd.ttf"
                ] + font_paths
        else:  # Linux/Mac
            font_paths = [
                "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf" if bold else "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
                "/usr/share/fonts/truetype/freefont/FreeSansBold.ttf" if bold else "/usr/share/fonts/truetype/freefont/FreeSans.ttf",
                "/System/Library/Fonts/Helvetica.ttc"
            ]
            
        for path in font_paths:
            try:
                if os.path.exists(path):
                    return ImageFont.truetype(path, size)
            except:
                continue
                
        # Default font fallback
        try:
            return ImageFont.load_default()
        except:
            return None

    def _write_video_writer(
        self, 
        frames: List[np.ndarray], 
        output_path: Path, 
        width: int, 
        height: int, 
        fps: int
    ):
        """Standard H.264 compatible MP4 writing via OpenCV"""
        # "avc1" is highly compatible across modern web browsers (Chrome, Safari)
        fourcc = cv2.VideoWriter_fourcc(*'mp4v')
        out = cv2.VideoWriter(str(output_path), fourcc, fps, (width, height))
        
        for frame in frames:
            # OpenCV expects BGR frames
            out.write(frame)
            
        out.release()

    def _add_audio_ffmpeg(self, video_path: Path, output_path: Path, options: Dict[str, Any], duration_sec: float):
        """Add background music or voiceover using FFmpeg with robust error-handling"""
        add_music = options.get('add_music', False)
        add_voiceover = options.get('add_voiceover', False)
        music_file = options.get('music_file')
        voiceover_file = options.get('voiceover_file')
        
        # Absolute path validation
        music_path = Path(music_file) if music_file else None
        voiceover_path = Path(voiceover_file) if voiceover_file else None
        
        has_music = add_music and music_path and music_path.exists()
        has_voice = add_voiceover and voiceover_path and voiceover_path.exists()
        
        if not has_music and not has_voice:
            # Just copy the video file to target location
            if output_path.exists():
                output_path.unlink()
            video_path.rename(output_path)
            return
            
        # Formulate FFmpeg CLI command
        # Standard input: the raw video clip
        cmd = ['ffmpeg', '-y', '-i', str(video_path)]
        
        # Build complex filter for audio overlay
        if has_music and has_voice:
            cmd.extend(['-i', str(music_path), '-i', str(voiceover_path)])
            # Mix voiceover with a lowered background track volume (0.25)
            cmd.extend([
                '-filter_complex',
                '[1:a]volume=0.25[bg];[2:a][bg]amix=inputs=2:duration=first[aout]',
                '-map', '0:v',
                '-map', '[aout]'
            ])
        elif has_music:
            cmd.extend(['-i', str(music_path)])
            cmd.extend([
                '-filter_complex',
                f'[1:a]aloop=loop=-1:size=2e9,volume=0.4,atrim=0:{duration_sec}[aout]',
                '-map', '0:v',
                '-map', '[aout]'
            ])
        elif has_voice:
            cmd.extend(['-i', str(voiceover_path)])
            cmd.extend([
                '-map', '0:v',
                '-map', '1:a'
            ])
            
        # Premium AAC audio codec, browser-compatible H.264 video encoding
        cmd.extend([
            '-c:v', 'libx264',
            '-preset', 'fast',
            '-crf', '22',
            '-c:a', 'aac',
            '-b:a', '192k',
            '-shortest',
            str(output_path)
        ])
        
        try:
            subprocess.run(cmd, check=True, stdout=subprocess.PIPE, stderr=subprocess.PIPE)
        except Exception as ex:
            print(f"FFmpeg audio mixing failed, falling back to direct video export: {ex}")
            # Robust fallback: bypass audio and just keep the video intact
            if output_path.exists():
                output_path.unlink()
            video_path.rename(output_path)


def generate_ambient_synth_track(duration_sec: int) -> str:
    """Procedurally generate a beautiful calming ambient drone chord progression as a WAV file."""
    import wave, struct, tempfile
    sample_rate = 22050
    num_samples = int(duration_sec * sample_rate)
    
    # Beautiful traditional pentatonic/ambient chord frequencies (E.g. G Maj7, C Maj7, E min9)
    # Soothing drone pad frequencies
    chords = [
        [196.00, 246.94, 293.66, 392.00],  # G Major Pad (G3, B3, D4, G4)
        [220.00, 261.63, 329.63, 440.00],  # A Minor Pad (A3, C4, E4, A4)
        [261.63, 329.63, 392.00, 523.25],  # C Major Pad (C4, E4, G4, C5)
        [164.81, 246.94, 329.63, 493.88],  # E Minor Pad (E3, B3, E4, B4)
    ]
    
    audio_data = bytearray()
    chord_duration = 4.0  # 4 seconds per chord
    
    for i in range(num_samples):
        t = i / sample_rate
        chord_idx = int(t / chord_duration) % len(chords)
        chord_freqs = chords[chord_idx]
        
        # Calculate fade-in and fade-out envelope for the chords
        chord_time = t % chord_duration
        envelope = 1.0
        if chord_time < 0.8:  # Soft fade-in
            envelope = chord_time / 0.8
        elif chord_time > (chord_duration - 0.8):  # Soft fade-out
            envelope = (chord_duration - chord_time) / 0.8
            
        sample_val = 0
        for freq in chord_freqs:
            # Soothing organ/synth wave: combine fundamental and subtle harmonics
            sample_val += math.sin(2 * math.pi * freq * t) * 0.4
            sample_val += math.sin(2 * math.pi * (freq * 1.5) * t) * 0.15 # perfect fifth harmonic
            sample_val += math.sin(2 * math.pi * (freq * 2.0) * t) * 0.1  # octave harmonic
            
        sample_val = (sample_val / len(chord_freqs)) * envelope * 0.3
        
        # Soft limiter / clipping protection
        sample_val = max(-1.0, min(1.0, sample_val))
        
        # Convert to 16-bit PCM integer
        pcm_val = int(sample_val * 32767)
        audio_data.extend(struct.pack('<h', pcm_val))
        
    temp_wav = tempfile.NamedTemporaryFile(suffix=".wav", delete=False)
    temp_wav.close()
    
    with wave.open(temp_wav.name, 'wb') as wav_file:
        wav_file.setnchannels(1)  # Mono
        wav_file.setsampwidth(2)  # 16-bit
        wav_file.setframerate(sample_rate)
        wav_file.writeframes(audio_data)
        
    return temp_wav.name

