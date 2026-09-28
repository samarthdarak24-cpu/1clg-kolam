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
    LAST_ANALYSIS, 
    noise_removal, 
    background_removal, 
    thresholding, 
    skeletonization, 
    tensor_normalization,
    init_db
)

class TestPreprocessingDirectly(unittest.TestCase):
    def setUp(self):
        init_db()
        # Create a simple 100x100 white square on black background
        self.img = np.zeros((100, 100, 3), dtype=np.uint8)
        cv2.rectangle(self.img, (20, 20), (80, 80), (255, 255, 255), -1)
        _, encoded = cv2.imencode('.png', self.img)
        self.img_bytes = encoded.tobytes()

    def get_upload_file(self):
        return UploadFile(filename="test.png", file=io.BytesIO(self.img_bytes))

    def test_noise_removal(self):
        async def run():
            upload_file = self.get_upload_file()
            res = await noise_removal(
                method="bilateral",
                sigmaColor=75.0,
                sigmaSpace=75.0,
                kernelSize=9,
                image=upload_file
            )
            self.assertTrue(res["success"])
            self.assertIn("processedImageUrl", res)
            self.assertIn("metrics", res)
            self.assertEqual(res["metrics"]["denoisingMethod"], "BILATERAL")
        asyncio.run(run())

    def test_background_removal(self):
        async def run():
            # Test direct upload GrabCut
            upload_file = self.get_upload_file()
            res = await background_removal(
                rect_x=10,
                rect_y=10,
                rect_w=80,
                rect_h=80,
                iterations=2,
                image=upload_file
            )
            self.assertTrue(res["success"])
            self.assertIn("processedImageUrl", res)
            self.assertIn("metrics", res)
            self.assertIn("foregroundRatio", res["metrics"])
        asyncio.run(run())

    def test_thresholding(self):
        async def run():
            upload_file = self.get_upload_file()
            res = await thresholding(
                method="otsu",
                blockSize=11,
                constantC=2.0,
                thresholdVal=127,
                image=upload_file
            )
            self.assertTrue(res["success"])
            self.assertIn("processedImageUrl", res)
            self.assertIn("histogram", res)
            self.assertEqual(len(res["histogram"]), 32)
        asyncio.run(run())

    def test_skeletonization(self):
        async def run():
            upload_file = self.get_upload_file()
            res = await skeletonization(image=upload_file)
            self.assertTrue(res["success"])
            self.assertIn("processedImageUrl", res)
            self.assertIn("metrics", res)
            self.assertIn("skeletonDensity", res["metrics"])
        asyncio.run(run())

    def test_tensor_normalization(self):
        async def run():
            upload_file = self.get_upload_file()
            res = await tensor_normalization(targetSize=200, image=upload_file)
            self.assertTrue(res["success"])
            self.assertIn("processedImageUrl", res)
            self.assertEqual(res["metrics"]["dimensions"], "200x200")
        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
