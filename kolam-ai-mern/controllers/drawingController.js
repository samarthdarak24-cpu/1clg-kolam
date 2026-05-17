const Drawing = require('../models/Drawing');

// GET /api/drawings
exports.getDrawings = async (req, res) => {
  try {
    const { page = 1, limit = 12, isPublic } = req.query;
    const query = {};
    if (isPublic !== undefined) query.isPublic = isPublic === 'true';

    const drawings = await Drawing.find(query)
      .sort({ updatedAt: -1 })
      .skip((page - 1) * limit)
      .limit(parseInt(limit));

    const total = await Drawing.countDocuments(query);
    res.json({ drawings, total });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch drawings' });
  }
};

// GET /api/drawings/:id
exports.getDrawingById = async (req, res) => {
  try {
    const drawing = await Drawing.findById(req.params.id);
    if (!drawing) return res.status(404).json({ error: 'Drawing not found' });
    res.json(drawing);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch drawing' });
  }
};

// POST /api/drawings
exports.createDrawing = async (req, res) => {
  try {
    const drawing = new Drawing(req.body);
    const saved = await drawing.save();
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to save drawing' });
  }
};

// PUT /api/drawings/:id
exports.updateDrawing = async (req, res) => {
  try {
    req.body.updatedAt = Date.now();
    const drawing = await Drawing.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!drawing) return res.status(404).json({ error: 'Drawing not found' });
    res.json(drawing);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update drawing' });
  }
};

// DELETE /api/drawings/:id
exports.deleteDrawing = async (req, res) => {
  try {
    const drawing = await Drawing.findByIdAndDelete(req.params.id);
    if (!drawing) return res.status(404).json({ error: 'Drawing not found' });
    res.json({ message: 'Drawing deleted' });
  } catch (error) {
    res.status(500).json({ error: 'Failed to delete drawing' });
  }
};
