const Pattern = require('../models/Pattern');
const Drawing = require('../models/Drawing');

// GET /api/gallery - combined public patterns + drawings
exports.getGallery = async (req, res) => {
  try {
    const { page = 1, limit = 12, type = 'all', sort = 'newest' } = req.query;
    const sortMap = { newest: { createdAt: -1 }, popular: { likes: -1 }, views: { views: -1 } };

    let items = [];
    let total = 0;

    if (type === 'all' || type === 'patterns') {
      const patterns = await Pattern.find({ isPublic: true })
        .sort(sortMap[sort] || sortMap.newest)
        .skip((page - 1) * limit)
        .limit(parseInt(limit))
        .select('name imageUrl category difficulty likes views createdAt isGenerated');

      items = [...items, ...patterns.map(p => ({ ...p.toObject(), itemType: 'pattern' }))];
      total += await Pattern.countDocuments({ isPublic: true });
    }

    if (type === 'all' || type === 'drawings') {
      const drawings = await Drawing.find({ isPublic: true })
        .sort(sortMap[sort] || sortMap.newest)
        .limit(parseInt(limit))
        .select('title thumbnailUrl symmetryMode likes createdAt');

      items = [...items, ...drawings.map(d => ({ ...d.toObject(), itemType: 'drawing' }))];
      total += await Drawing.countDocuments({ isPublic: true });
    }

    res.json({
      items,
      pagination: { total, page: parseInt(page), pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch gallery' });
  }
};

// POST /api/gallery/share/:id
exports.shareToGallery = async (req, res) => {
  try {
    const { type } = req.body; // 'pattern' or 'drawing'
    let item;

    if (type === 'pattern') {
      item = await Pattern.findByIdAndUpdate(req.params.id, { isPublic: true }, { new: true });
    } else {
      item = await Drawing.findByIdAndUpdate(req.params.id, { isPublic: true }, { new: true });
    }

    if (!item) return res.status(404).json({ error: 'Item not found' });
    res.json({ message: 'Shared to gallery successfully', item });
  } catch (error) {
    res.status(500).json({ error: 'Failed to share' });
  }
};
