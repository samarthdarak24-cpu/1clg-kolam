import io
import cv2
import numpy as np
import unittest
import asyncio
import sys
import os
from fastapi import UploadFile

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    app,
    init_db,
    pattern_detection_curves,
    pattern_detection_loops,
    pattern_detection_junctions,
    pattern_detection_strokes,
    pattern_detection_statistics
)

class TestPatternDetectionEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        # Create a simple 200x200 black image with some white contours representing drawing paths
        self.img = np.zeros((200, 200, 3), dtype=np.uint8)
        # Draw some curved strokes (line loops, intersections)
        cv2.circle(self.img, (100, 100), 40, (255, 255, 255), 2) # A loop cycle
        cv2.line(self.img, (20, 100), (180, 100), (255, 255, 255), 2) # Intersecting horizontal line
        cv2.line(self.img, (100, 20), (100, 180), (255, 255, 255), 2) # Intersecting vertical line
        
        _, encoded = cv2.imencode('.png', self.img)
        self.img_bytes = encoded.tobytes()

    def get_upload_file(self):
        return UploadFile(filename="pattern.png", file=io.BytesIO(self.img_bytes))

    def test_pattern_detection_pipeline(self):
        async def run():
            upload_file = self.get_upload_file()
            
            # 1. Test Curve Detection
            curves_res = await pattern_detection_curves(
                approxEpsilon=1.0,
                image=upload_file
            )
            self.assertTrue(curves_res["success"])
            self.assertIn("curves", curves_res)
            self.assertIn("svgPaths", curves_res)
            self.assertGreaterEqual(curves_res["count"], 0)

            # 2. Test Loop Isolation
            loops_res = await pattern_detection_loops(
                image=None # Uses cached
            )
            self.assertTrue(loops_res["success"])
            self.assertIn("loops", loops_res)
            self.assertGreaterEqual(loops_res["count"], 0)

            # 3. Test Junction Detection
            junctions_res = await pattern_detection_junctions(
                searchRadius=15,
                image=None # Uses cached
            )
            self.assertTrue(junctions_res["success"])
            self.assertIn("junctions", junctions_res)
            self.assertGreaterEqual(junctions_res["count"], 0)

            # 4. Test Stroke Tracking
            strokes_res = await pattern_detection_strokes(
                image=None # Uses cached
            )
            self.assertTrue(strokes_res["success"])
            self.assertIn("strokes", strokes_res)
            self.assertGreaterEqual(strokes_res["count"], 0)

            # 5. Test Statistics
            stats_res = await pattern_detection_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("totalCurves", stats_res)
            self.assertIn("totalLoops", stats_res)
            self.assertIn("totalJunctions", stats_res)
            self.assertIn("totalStrokes", stats_res)
            self.assertIn("confidence", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
