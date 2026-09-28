import unittest
import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    init_db, similar_search_feature_matching, similar_search_shape_matching,
    similar_search_symmetry_matching, similar_search_similarity_score_endpoint,
    similar_search_statistics, LAST_ANALYSIS
)

class TestSimilarSearchEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-similar-search"

    def test_similar_search_pipeline(self):
        async def run():
            feat_res = await similar_search_feature_matching()
            self.assertTrue(feat_res["success"])
            self.assertIn("featureMatching", feat_res)
            self.assertIn("similarPatterns", feat_res["featureMatching"])

            shape_res = await similar_search_shape_matching()
            self.assertTrue(shape_res["success"])
            self.assertIn("shapeMatching", shape_res)
            self.assertIn("hausdorffDistance", shape_res["shapeMatching"])

            sym_res = await similar_search_symmetry_matching()
            self.assertTrue(sym_res["success"])
            self.assertIn("symmetryMatching", sym_res)

            score_res = await similar_search_similarity_score_endpoint()
            self.assertTrue(score_res["success"])
            self.assertIn("similarityScore", score_res)

            stats_res = await similar_search_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("featureMatching", stats_res)
            self.assertIn("shapeMatching", stats_res)
            self.assertIn("symmetryMatching", stats_res)
            self.assertIn("similarityScore", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
