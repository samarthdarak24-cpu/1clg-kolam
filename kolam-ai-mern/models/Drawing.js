const mongoose = require('mongoose');

const DrawingSchema = new mongoose.Schema({
  title: { type: String, default: 'Untitled Drawing' },
  canvasData: { type: String, required: true }, // JSON string of canvas objects
  svgData: String,
  thumbnailUrl: String,
  width: { type: Number, default: 800 },
  height: { type: Number, default: 600 },
  symmetryMode: { type: String, enum: ['none', 'horizontal', 'vertical', 'radial-4', 'radial-8'], default: 'none' },
  isPublic: { type: Boolean, default: false },
  likes: { type: Number, default: 0 },
  tags: [String],
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Drawing', DrawingSchema);
