import unittest
import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    init_db, chalk_guide_dot_layout, chalk_guide_stroke_order,
    chalk_guide_drawing_steps, chalk_guide_export_formats, chalk_guide_statistics, LAST_ANALYSIS
)

class TestChalkGuideEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-chalk-guide"

    def test_chalk_guide_pipeline(self):
        async def run():
            layout_res = await chalk_guide_dot_layout()
            self.assertTrue(layout_res["success"])
            self.assertIn("dotLayout", layout_res)
            self.assertIn("dotsCount", layout_res["dotLayout"])

            order_res = await chalk_guide_stroke_order()
            self.assertTrue(order_res["success"])
            self.assertIn("strokeOrder", order_res)

            steps_res = await chalk_guide_drawing_steps()
            self.assertTrue(steps_res["success"])
            self.assertIn("drawingSteps", steps_res)
            self.assertEqual(len(steps_res["drawingSteps"]["steps"]), 4)

            formats_res = await chalk_guide_export_formats()
            self.assertTrue(formats_res["success"])
            self.assertIn("exportFormats", formats_res)

            stats_res = await chalk_guide_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("dotLayout", stats_res)
            self.assertIn("strokeOrder", stats_res)
            self.assertIn("drawingSteps", stats_res)
            self.assertIn("exportFormats", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
