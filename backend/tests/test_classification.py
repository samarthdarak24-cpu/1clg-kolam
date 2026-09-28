import unittest
import asyncio
import sys
import os
import json

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    app,
    init_db,
    classification_type,
    classification_confidence,
    classification_style,
    classification_category,
    classification_statistics,
    LAST_ANALYSIS
)

class TestKolamClassificationEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        # Seed cache mock features
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-id"
        LAST_ANALYSIS["dots"] = [(10, 10), (20, 20), (30, 30)]
        LAST_ANALYSIS["gridRows"] = 3
        LAST_ANALYSIS["gridCols"] = 3
        LAST_ANALYSIS["spacingConsistency"] = 0.02
        LAST_ANALYSIS["curves"] = [{"len": 12}, {"len": 15}]
        LAST_ANALYSIS["loops"] = [{"area": 400}, {"area": 300}]
        LAST_ANALYSIS["junctions"] = [{"x": 10, "y": 10}, {"x": 20, "y": 20}]

    def test_classification_pipeline(self):
        async def run():
            # 1. Test Type Classification
            type_res = await classification_type()
            self.assertTrue(type_res["success"])
            self.assertIn("typeDetection", type_res)
            self.assertIn("confidence", type_res)
            self.assertIn("topK", type_res)

            # 2. Test Confidence
            conf_res = await classification_confidence()
            self.assertTrue(conf_res["success"])
            self.assertIn("confidence", conf_res)

            # 3. Test Style Detection
            style_res = await classification_style()
            self.assertTrue(style_res["success"])
            self.assertIn("styleDetection", style_res)
            self.assertIn("traditionalScore", style_res["styleDetection"])

            # 4. Test Category Prediction
            cat_res = await classification_category()
            self.assertTrue(cat_res["success"])
            self.assertIn("categoryPrediction", cat_res)

            # 5. Test Statistics & DB Saving
            stats_res = await classification_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("typeDetection", stats_res)
            self.assertIn("styleDetection", stats_res)
            self.assertIn("categoryPrediction", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
