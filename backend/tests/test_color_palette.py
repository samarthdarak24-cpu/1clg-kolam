import unittest
import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    init_db, color_palette_dominant, color_palette_match, color_palette_harmony,
    color_palette_traditional, color_palette_statistics, LAST_ANALYSIS
)

class TestColorPaletteEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-color-palette"

    def test_color_palette_pipeline(self):
        async def run():
            dom_res = await color_palette_dominant()
            self.assertTrue(dom_res["success"])
            self.assertIn("dominantColors", dom_res)
            self.assertGreater(len(dom_res["dominantColors"]["colors"]), 0)

            match_res = await color_palette_match()
            self.assertTrue(match_res["success"])
            self.assertIn("paletteMatch", match_res)

            harm_res = await color_palette_harmony()
            self.assertTrue(harm_res["success"])
            self.assertIn("harmonyData", harm_res)

            trad_res = await color_palette_traditional()
            self.assertTrue(trad_res["success"])
            self.assertIn("traditionalColors", trad_res)

            stats_res = await color_palette_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("dominantColors", stats_res)
            self.assertIn("paletteMatch", stats_res)
            self.assertIn("harmonyData", stats_res)
            self.assertIn("traditionalColors", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
