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
    dot_grid_detect,
    dot_grid_reconstruct,
    dot_grid_missing,
    dot_grid_statistics
)

class TestDotGridEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        # Create a simple 200x200 black image with 9 dots arranged in a 3x3 grid
        self.img = np.zeros((200, 200, 3), dtype=np.uint8)
        # Draw 9 dots (at coordinates 50, 100, 150)
        self.points = []
        for r in [50, 100, 150]:
            for c in [50, 100, 150]:
                cv2.circle(self.img, (c, r), 6, (255, 255, 255), -1)
                self.points.append((c, r))
        
        _, encoded = cv2.imencode('.png', self.img)
        self.img_bytes = encoded.tobytes()

    def get_upload_file(self):
        return UploadFile(filename="grid.png", file=io.BytesIO(self.img_bytes))

    def test_dot_grid_pipeline(self):
        async def run():
            upload_file = self.get_upload_file()
            # 1. Test Dot Detection
            detect_res = await dot_grid_detect(
                minDist=15,
                param1=100,
                param2=10,
                minRadius=2,
                maxRadius=25,
                image=upload_file
            )
            self.assertTrue(detect_res["success"])
            self.assertIn("dots", detect_res)
            self.assertGreater(detect_res["count"], 0)

            # 2. Test Grid Reconstruction
            reconstruct_res = await dot_grid_reconstruct(
                tolerance=15,
                image=None  # Should use cached dots
            )
            self.assertTrue(reconstruct_res["success"])
            self.assertIn("lattice", reconstruct_res)
            self.assertGreater(reconstruct_res["rows"], 0)
            self.assertGreater(reconstruct_res["cols"], 0)

            # 3. Test Missing Dots Detection
            missing_res = await dot_grid_missing(
                image=None  # Should use cached
            )
            self.assertTrue(missing_res["success"])
            self.assertIn("missingDots", missing_res)

            # 4. Test Statistics Retrieval
            stats_res = await dot_grid_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("totalDetected", stats_res)
            self.assertIn("densityScore", stats_res)
            self.assertIn("confidence", stats_res)
            self.assertIn("gridRows", stats_res)
            self.assertIn("gridCols", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
