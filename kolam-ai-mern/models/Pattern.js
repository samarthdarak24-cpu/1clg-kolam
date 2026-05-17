const mongoose = require('mongoose');

const StepSchema = new mongoose.Schema({
  stepNumber: Number,
  description: String,
  imageUrl: String,
  svgData: String,
});

const PatternSchema = new mongoose.Schema({
  name: { type: String, required: true },
  imageUrl: { type: String, required: true },
  processedImageUrl: String,
  category: {
    type: String,
    enum: ['Pulli Kolam', 'Sikku Kolam', 'Freehand', 'Padi Kolam', 'Mixed'],
    default: 'Freehand',
  },
  difficulty: {
    level: { type: String, enum: ['Beginner', 'Intermediate', 'Advanced', 'Expert'], default: 'Beginner' },
    score: { type: Number, min: 1, max: 10, default: 1 },
    estimatedMinutes: Number,
  },
  analysisData: {
    complexityScore: Number,
    symmetryRank: String,
    symmetryScore: Number,
    symmetryDeviation: Number,
    neuralFit: String,
    matchedPatterns: Number,
    nodeCount: Number,
    edgeSensitivity: Number,
    noiseSuppression: Number,
    confidence: Number,
    boundingBoxes: [{ x: Number, y: Number, width: Number, height: Number, label: String, confidence: Number }],
  },
  dotGrid: {
    rows: Number,
    cols: Number,
    spacing: Number,
    detected: Boolean,
  },
  colorPalette: [{ hex: String, rgb: String, percentage: Number, name: String }],
  steps: [StepSchema],
  features: {
    symmetryDetection: Boolean,
    fractalMapping: Boolean,
    colorHistogram: Boolean,
  },
  tags: [String],
  region: String,
  festival: String,
  culturalContext: String,
  likes: { type: Number, default: 0 },
  views: { type: Number, default: 0 },
  isPublic: { type: Boolean, default: true },
  isGenerated: { type: Boolean, default: false },
  generationPrompt: String,
  createdAt: { type: Date, default: Date.now },
  updatedAt: { type: Date, default: Date.now },
}, { strict: false });

PatternSchema.pre('save', function (next) {
  this.updatedAt = Date.now();
  next();
});

// Indexes for performance
PatternSchema.index({ category: 1 });
PatternSchema.index({ 'difficulty.level': 1 });
PatternSchema.index({ createdAt: -1 });
PatternSchema.index({ likes: -1 });
PatternSchema.index({ views: -1 });
PatternSchema.index({ isPublic: 1 });

// Text search index
PatternSchema.index({ name: 'text', tags: 'text' });

module.exports = mongoose.model('Pattern', PatternSchema);
