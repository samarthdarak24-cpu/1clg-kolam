import unittest
import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    init_db, research_math, research_graph, research_symmetry,
    research_export, research_statistics, LAST_ANALYSIS
)

class TestResearchHubEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-research"

    def test_research_pipeline(self):
        async def run():
            math_res = await research_math()
            self.assertTrue(math_res["success"])
            self.assertIn("mathematicalAnalysis", math_res)

            graph_res = await research_graph()
            self.assertTrue(graph_res["success"])
            self.assertIn("graphTheory", graph_res)

            sym_res = await research_symmetry()
            self.assertTrue(sym_res["success"])
            self.assertIn("symmetryResearch", sym_res)

            export_res = await research_export()
            self.assertTrue(export_res["success"])
            self.assertIn("exportResearch", export_res)

            stats_res = await research_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("mathematicalAnalysis", stats_res)
            self.assertIn("graphTheory", stats_res)
            self.assertIn("symmetryResearch", stats_res)
            self.assertIn("exportResearch", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
