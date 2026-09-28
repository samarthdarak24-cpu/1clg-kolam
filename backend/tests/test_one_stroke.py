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
    one_stroke_start,
    one_stroke_end,
    one_stroke_circuit,
    one_stroke_score,
    one_stroke_statistics,
    LAST_ANALYSIS
)

class TestOneStrokeEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        # Seed cache mock features with an Eulerian Circuit graph
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-id-one-stroke"
        # 3 nodes forming a closed triangle loop
        LAST_ANALYSIS["graph"] = {
            "nodes": [
                {"id": 0, "x": 10, "y": 10, "degree": 2},
                {"id": 1, "x": 50, "y": 10, "degree": 2},
                {"id": 2, "x": 30, "y": 50, "degree": 2}
            ],
            "edges": [
                {"source": 0, "target": 1},
                {"source": 1, "target": 2},
                {"source": 2, "target": 0}
            ]
        }

    def test_one_stroke_pipeline(self):
        async def run():
            # 1. Test Start Points
            start_res = await one_stroke_start()
            self.assertTrue(start_res["success"])
            self.assertIn("startPoints", start_res)
            self.assertTrue(len(start_res["startPoints"]) > 0)

            # 2. Test End Points
            end_res = await one_stroke_end()
            self.assertTrue(end_res["success"])
            self.assertIn("endPoints", end_res)

            # 3. Test Circuit Validation
            circ_res = await one_stroke_circuit()
            self.assertTrue(circ_res["success"])
            self.assertTrue(circ_res["eulerCircuitData"]["isCircuit"])
            self.assertTrue(circ_res["eulerCircuitData"]["isPath"])

            # 4. Test Score Computation
            score_res = await one_stroke_score()
            self.assertTrue(score_res["success"])
            self.assertEqual(score_res["strokeScoreData"]["score"], 100)
            self.assertEqual(score_res["strokeScoreData"]["metrics"]["requiredStrokes"], 1)

            # 5. Test DB Saving Statistics
            stats_res = await one_stroke_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("strokeScoreData", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
