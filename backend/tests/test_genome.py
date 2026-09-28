import unittest
import asyncio
import sys
import os

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from main import (
    init_db, genome_pattern_dna, genome_symmetry_dna,
    genome_complexity_dna, genome_id_endpoint, genome_statistics, LAST_ANALYSIS
)

class TestGenomeEndpoints(unittest.TestCase):
    def setUp(self):
        init_db()
        LAST_ANALYSIS.clear()
        LAST_ANALYSIS["id"] = "test-kolam-genome"

    def test_genome_pipeline(self):
        async def run():
            dna_res = await genome_pattern_dna()
            self.assertTrue(dna_res["success"])
            self.assertIn("patternDna", dna_res)
            self.assertIn("dnaSequence", dna_res["patternDna"])

            sym_res = await genome_symmetry_dna()
            self.assertTrue(sym_res["success"])
            self.assertIn("symmetryDna", sym_res)
            self.assertEqual(sym_res["symmetryDna"]["rotationalOrder"], 4)

            comp_res = await genome_complexity_dna()
            self.assertTrue(comp_res["success"])
            self.assertIn("complexityDna", comp_res)

            id_res = await genome_id_endpoint()
            self.assertTrue(id_res["success"])
            self.assertIn("genomeId", id_res)
            self.assertTrue(id_res["genomeId"]["genomeId"].startswith("KG-"))

            stats_res = await genome_statistics()
            self.assertTrue(stats_res["success"])
            self.assertIn("patternDna", stats_res)
            self.assertIn("symmetryDna", stats_res)
            self.assertIn("complexityDna", stats_res)
            self.assertIn("genomeId", stats_res)

        asyncio.run(run())

if __name__ == '__main__':
    unittest.main()
