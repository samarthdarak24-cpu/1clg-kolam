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
    graph_nodes,
    graph_edges,
    graph_euler,
    graph_network,
    graph_statistics,
    LAST_ANALYSIS
)

class TestKolamGraphAnalysisEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        # Seed cache mock features
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-id"
        LAST_ANALYSIS["detected_dots"] = [(10, 10), (20, 20), (30, 30)]
        LAST_ANALYSIS["grid_rows"] = 3
        LAST_ANALYSIS["grid_cols"] = 3
        LAST_ANALYSIS["spacing"] = 10.0
        # Provide curves that link junctions
        LAST_ANALYSIS["curves"] = [
            {"len": 15.0, "points": [[10, 10], [15, 10], [20, 20]]},
            {"len": 25.0, "points": [[20, 20], [25, 25], [30, 30]]}
        ]
        LAST_ANALYSIS["loops"] = []
        LAST_ANALYSIS["junctions"] = [
            {"x": 10, "y": 10, "type": "Corner"},
            {"x": 20, "y": 20, "type": "X-junction"},
            {"x": 30, "y": 30, "type": "Corner"}
        ]

    def test_graph_analysis_pipeline(self):
        async def run():
            # 1. Test Node Analysis
            nodes_res = await graph_nodes()
            self.assertTrue(nodes_res["success"])
            self.assertIn("nodes", nodes_res)
            self.assertTrue(len(nodes_res["nodes"]) > 0)
            self.assertIn("degree", nodes_res["nodes"][0])
            self.assertIn("degreeCentrality", nodes_res["nodes"][0])

            # 2. Test Edge Analysis
            edges_res = await graph_edges()
            self.assertTrue(edges_res["success"])
            self.assertIn("edges", edges_res)
            self.assertTrue(len(edges_res["edges"]) > 0)
            self.assertIn("isBridge", edges_res["edges"][0])

            # 3. Test Euler Path solver
            euler_res = await graph_euler()
            self.assertTrue(euler_res["success"])
            self.assertIn("eulerianData", euler_res)
            self.assertIn("exists", euler_res["eulerianData"])

            # 4. Test Network layout
            net_res = await graph_network()
            self.assertTrue(net_res["success"])
            self.assertIn("springLayoutNodes", net_res)

            # 5. Test DB saving statistics
            stats_res = await graph_statistics()
            self.assertTrue(stats_res["success"])
            self.assertEqual(stats_res["totalNodes"], len(nodes_res["nodes"]))
            self.assertEqual(stats_res["totalEdges"], len(edges_res["edges"]))

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
