import unittest
import asyncio
import sys
import os

# Add parent directory to path
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    app,
    init_db,
    symmetry_reflection,
    symmetry_rotational,
    symmetry_radial,
    symmetry_score,
    symmetry_statistics,
    LAST_ANALYSIS
)

class TestSymmetryEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        # Seed cache mock features with a symmetrical 4-point square
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-id-symmetry"
        LAST_ANALYSIS["graph"] = {
            "nodes": [
                {"id": 0, "x": -100, "y": -100, "degree": 2},
                {"id": 1, "x": 100, "y": -100, "degree": 2},
                {"id": 2, "x": 100, "y": 100, "degree": 2},
                {"id": 3, "x": -100, "y": 100, "degree": 2}
            ],
            "edges": []
        }

    def test_symmetry_pipeline(self):
        async def run():
            # 1. Test Reflection Axes
            refl_res = await symmetry_reflection()
            self.assertTrue(refl_res["success"])
            self.assertIn("reflectionAxes", refl_res)
            # A square should have 4 axes of symmetry
            self.assertTrue(len(refl_res["reflectionAxes"]) > 0)

            # 2. Test Rotational Symmetry
            rot_res = await symmetry_rotational()
            self.assertTrue(rot_res["success"])
            self.assertTrue(rot_res["rotationalData"]["hasRotational"])
            self.assertEqual(rot_res["rotationalData"]["order"], 4) # 90 degree rotation

            # 3. Test Radial Sectors
            rad_res = await symmetry_radial()
            self.assertTrue(rad_res["success"])
            self.assertIn("sectorsCount", rad_res["radialSectors"])

            # 4. Test Symmetry Score
            score_res = await symmetry_score()
            self.assertTrue(score_res["success"])
            self.assertIn("radar", score_res["symmetryScoreData"])

            # 5. Test DB Saving Statistics
            stats_res = await symmetry_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("symmetryScoreData", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
