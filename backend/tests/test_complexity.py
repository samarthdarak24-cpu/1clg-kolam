import unittest
import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    init_db, complexity_loops, complexity_density, complexity_crossings,
    complexity_difficulty, complexity_statistics, LAST_ANALYSIS
)

class TestComplexityEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-complexity"
        LAST_ANALYSIS["graph"] = {
            "nodes": [
                {"id": 0, "x": 0, "y": 0, "degree": 3},
                {"id": 1, "x": 100, "y": 0, "degree": 3},
                {"id": 2, "x": 100, "y": 100, "degree": 3},
                {"id": 3, "x": 0, "y": 100, "degree": 3},
                {"id": 4, "x": 50, "y": 50, "degree": 4}
            ],
            "edges": [
                {"source": 0, "target": 1},
                {"source": 1, "target": 2},
                {"source": 2, "target": 3},
                {"source": 3, "target": 0},
                {"source": 0, "target": 4},
                {"source": 1, "target": 4},
                {"source": 2, "target": 4},
                {"source": 3, "target": 4}
            ]
        }

    def test_complexity_pipeline(self):
        async def run():
            loop_res = await complexity_loops()
            self.assertTrue(loop_res["success"])
            self.assertIn("totalLoops", loop_res["loopData"])
            self.assertGreater(loop_res["loopData"]["totalLoops"], 0)

            dens_res = await complexity_density()
            self.assertTrue(dens_res["success"])
            self.assertIn("densityIndex", dens_res["densityData"])

            cross_res = await complexity_crossings()
            self.assertTrue(cross_res["success"])
            self.assertIn("totalCrossings", cross_res["crossingData"])

            diff_res = await complexity_difficulty()
            self.assertTrue(diff_res["success"])
            self.assertIn("level", diff_res["difficultyData"])

            stats_res = await complexity_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("difficultyData", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
