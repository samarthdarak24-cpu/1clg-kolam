const express = require('express');
const router = express.Router();
const Pattern = require('../models/Pattern');

// POST /api/export/pattern/:id
router.post('/pattern/:id', async (req, res) => {
  try {
    const { format = 'json' } = req.body;
    const pattern = await Pattern.findById(req.params.id);
    if (!pattern) return res.status(404).json({ error: 'Pattern not found' });

    if (format === 'json') {
      res.setHeader('Content-Disposition', `attachment; filename="kolam-${pattern._id}.json"`);
      res.setHeader('Content-Type', 'application/json');
      return res.json(pattern);
    }

    res.json({ message: 'Export queued', format, patternId: pattern._id });
  } catch (error) {
    res.status(500).json({ error: 'Export failed' });
  }
});

// GET /api/export/anomalies
router.get('/anomalies', async (req, res) => {
  try {
    const anomalies = await Pattern.find({
      'analysisData.symmetryScore': { $lt: 80 },
    }).limit(50).select('name imageUrl analysisData.symmetryScore category createdAt');
    res.json({ anomalies, count: anomalies.length });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch anomalies' });
  }
});

module.exports = router;
