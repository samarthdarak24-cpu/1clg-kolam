import unittest
import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    init_db, generator_pulli, generator_sikku, generator_custom,
    generator_style_transfer, generator_statistics, LAST_ANALYSIS
)

class TestAiGeneratorEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-generator"

    def test_generator_pipeline(self):
        async def run():
            pulli_res = await generator_pulli({"gridSize": 5, "symmetry": "Rotational"})
            self.assertTrue(pulli_res["success"])
            self.assertIn("pulliGenerator", pulli_res)
            self.assertEqual(len(pulli_res["pulliGenerator"]["dots"]), 25)

            sikku_res = await generator_sikku({"loops": 3, "symmetry": "Bilateral"})
            self.assertTrue(sikku_res["success"])
            self.assertIn("sikkuGenerator", sikku_res)
            self.assertEqual(len(sikku_res["sikkuGenerator"]["paths"]), 3)

            custom_res = await generator_custom({"complexity": 50, "style": "Geometric"})
            self.assertTrue(custom_res["success"])
            self.assertIn("customGenerator", custom_res)

            style_res = await generator_style_transfer()
            self.assertTrue(style_res["success"])
            self.assertIn("styleTransfer", style_res)

            stats_res = await generator_statistics({"gridSize": 5, "symmetry": "Rotational", "loops": 3, "complexity": 50, "style": "Geometric"})
            self.assertTrue(stats_res["success"])
            self.assertIn("pulliGenerator", stats_res)
            self.assertIn("sikkuGenerator", stats_res)
            self.assertIn("customGenerator", stats_res)
            self.assertIn("styleTransfer", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
