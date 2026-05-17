const Pattern = require('../models/Pattern');

// GET /api/patterns - with search, filter, pagination
exports.getPatterns = async (req, res) => {
  try {
    const { page = 1, limit = 12, category, difficulty, region, festival, search, sort = 'newest' } = req.query;
    const query = { isPublic: true };

    if (category) query.category = category;
    if (difficulty) query['difficulty.level'] = difficulty;
    if (region) query.region = region;
    if (festival) query.festival = festival;
    if (search) query.$text = { $search: search };

    const sortMap = {
      newest: { createdAt: -1 },
      oldest: { createdAt: 1 },
      popular: { likes: -1 },
      views: { views: -1 },
    };

    const patterns = await Pattern.find(query)
      .sort(sortMap[sort] || sortMap.newest)
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Pattern.countDocuments(query);

    res.json({
      patterns,
      pagination: {
        total,
        page: parseInt(page),
        pages: Math.ceil(total / limit),
        limit: parseInt(limit),
      },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch patterns' });
  }
};

// GET /api/patterns/:id
exports.getPatternById = async (req, res) => {
  try {
    const pattern = await Pattern.findByIdAndUpdate(
      req.params.id,
      { $inc: { views: 1 } },
      { new: true }
    );
    if (!pattern) return res.status(404).json({ error: 'Pattern not found' });
    res.json(pattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch pattern' });
  }
};

// POST /api/patterns
exports.createPattern = async (req, res) => {
  try {
    const pattern = new Pattern(req.body);
    const saved = await pattern.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create pattern' });
  }
};

// PUT /api/patterns/:id
exports.updatePattern = async (req, res) => {
  try {
    const pattern = await Pattern.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    if (!pattern) return res.status(404).json({ error: 'Pattern not found' });
    res.json(pattern);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update pattern' });
  }
};

// DELETE /api/patterns/:id
exports.deletePattern = async (req, res) => {
  try {
    const pattern = await Pattern.findByIdAndDelete(req.params.id);
    if (!pattern) return res.status(404).json({ error: 'Pattern not found' });
    res.json({ message: 'Pattern deleted successfully' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete pattern' });
  }
};

// POST /api/patterns/:id/like
exports.likePattern = async (req, res) => {
  try {
    const pattern = await Pattern.findByIdAndUpdate(
      req.params.id,
      { $inc: { likes: 1 } },
      { new: true }
    );
    if (!pattern) return res.status(404).json({ error: 'Pattern not found' });
    res.json({ likes: pattern.likes });
  } catch (error) {
    res.status(500).json({ error: 'Failed to like pattern' });
  }
};

// GET /api/patterns/categories/list
exports.getCategories = async (req, res) => {
  try {
    const categories = await Pattern.aggregate([
      { $group: { _id: '$category', count: { $sum: 1 }, avgDifficulty: { $avg: '$difficulty.score' } } },
      { $sort: { count: -1 } }
    ]);
    res.json(categories);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// GET /api/patterns/academic/gestures
exports.getAcademicGestures = async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const datasetPath = path.join(__dirname, '../../project_new_hackation_kolam/models/traditional_gesture_dataset.json');
    
    if (fs.existsSync(datasetPath)) {
      const rawData = fs.readFileSync(datasetPath, 'utf8');
      const data = JSON.parse(rawData);
      return res.json(data);
    }
    
    // Graceful fallback dictionary
    res.json({
      orthogonal: {
        "orth_g1": { "name": "Orthogonal Loop", "type": "Loop Segment", "description": "Loop wrapping 90-degrees around a dot." }
      },
      diagonal: {
        "diag_g1": { "name": "Diagonal S-Curve", "type": "Sikku Wave", "description": "Continuous S-shaped stroke weaving diagonally." }
      },
      special: {}
    });
  } catch (error) {
    console.error("Error reading academic gestures:", error);
    res.status(500).json({ error: 'Failed to fetch academic gestures' });
  }
};

// GET /api/patterns/academic/dataset
exports.getAcademicDataset = async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const datasetPath = path.join(__dirname, '../../project_new_hackation_kolam/models/kolam_academic_dataset.csv');
    
    if (!fs.existsSync(datasetPath)) {
      return res.status(404).json({ error: 'Academic dataset CSV not found.' });
    }
    
    const fileContent = fs.readFileSync(datasetPath, 'utf8');
    const lines = fileContent.trim().split('\n');
    
    if (lines.length < 2) {
      return res.json([]);
    }
    
    // Parse headers
    const headers = lines[0].replace(/"/g, '').split(',');
    
    // Return a curated slice of 150 rows to keep payloads fast and responsive
    const rows = [];
    const maxRows = Math.min(lines.length, 151); // Header + 150 items
    
    for (let i = 1; i < maxRows; i++) {
      const currentline = lines[i].replace(/"/g, '').split(',');
      const obj = {};
      for (let j = 0; j < headers.length; j++) {
        const val = currentline[j];
        // Parse numbers as floats/ints
        obj[headers[j]] = isNaN(val) ? val : parseFloat(val);
      }
      rows.push(obj);
    }
    
    res.json({
      totalDownloaded: lines.length - 1,
      curatedSample: rows
    });
  } catch (error) {
    console.error("Error reading academic dataset CSV:", error);
    res.status(500).json({ error: 'Failed to fetch academic dataset' });
  }
};
