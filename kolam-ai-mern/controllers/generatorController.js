const Pattern = require('../models/Pattern');

// Simulate AI generation (replace with Stable Diffusion API)
const generateKolamSVG = (prompt, complexity, style) => {
  const size = 400;
  const cx = size / 2;
  const cy = size / 2;
  const layers = Math.min(Math.max(complexity, 1), 5);

  let paths = '';
  // Generate concentric geometric patterns
  for (let l = 1; l <= layers; l++) {
    const r = (l / layers) * (size * 0.42);
    const points = 8 * l;
    const pts = [];
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * Math.PI * 2 - Math.PI / 2;
      const vary = l % 2 === 0 ? 0.85 : 1;
      pts.push(`${cx + Math.cos(angle) * r * vary},${cy + Math.sin(angle) * r * vary}`);
    }
    paths += `<polygon points="${pts.join(' ')}" fill="none" stroke="#3525cd" stroke-width="${2 - l * 0.2}" opacity="${0.9 - l * 0.1}"/>`;

    // Add petal shapes
    for (let i = 0; i < 8; i++) {
      const a1 = (i / 8) * Math.PI * 2;
      const a2 = ((i + 0.5) / 8) * Math.PI * 2;
      const x1 = cx + Math.cos(a1) * r;
      const y1 = cy + Math.sin(a1) * r;
      const x2 = cx + Math.cos(a2) * r * 0.7;
      const y2 = cy + Math.sin(a2) * r * 0.7;
      paths += `<line x1="${cx}" y1="${cy}" x2="${x1}" y2="${y1}" stroke="#004d70" stroke-width="1" opacity="0.5"/>`;
    }
  }

  // Center dot
  paths += `<circle cx="${cx}" cy="${cy}" r="6" fill="#3525cd"/>`;

  // Outer border dots
  for (let i = 0; i < 16; i++) {
    const angle = (i / 16) * Math.PI * 2;
    const r = size * 0.46;
    paths += `<circle cx="${cx + Math.cos(angle) * r}" cy="${cy + Math.sin(angle) * r}" r="3" fill="#3525cd"/>`;
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" width="${size}" height="${size}" style="background:#f8f9ff">${paths}</svg>`;
};

// POST /api/generator/generate
exports.generatePattern = async (req, res) => {
  try {
    const { prompt, style = 'Traditional', complexity = 3, colorPalette = [] } = req.body;

    if (!prompt) return res.status(400).json({ error: 'Prompt is required' });

    // Simulate generation delay
    await new Promise(resolve => setTimeout(resolve, 1500));

    const svgData = generateKolamSVG(prompt, complexity, style);
    const categories = ['Pulli Kolam', 'Sikku Kolam', 'Freehand', 'Padi Kolam'];
    const category = categories[Math.floor(Math.random() * categories.length)];

    const pattern = new Pattern({
      name: prompt.slice(0, 60),
      imageUrl: '',
      category,
      isGenerated: true,
      generationPrompt: prompt,
      difficulty: {
        level: ['Beginner', 'Intermediate', 'Advanced', 'Expert'][Math.min(complexity - 1, 3)],
        score: complexity * 2,
        estimatedMinutes: complexity * 15,
      },
      analysisData: {
        complexityScore: complexity * 1.8,
        symmetryRank: 'Radial-8',
        symmetryScore: 95,
        neuralFit: 'Optimal',
        nodeCount: complexity * 24,
        confidence: 0.92,
      },
      colorPalette: colorPalette.length > 0 ? colorPalette : [
        { hex: '#3525cd', rgb: '53,37,205', percentage: 40, name: 'Primary Blue' },
        { hex: '#004d70', rgb: '0,77,112', percentage: 30, name: 'Deep Teal' },
        { hex: '#f8f9ff', rgb: '248,249,255', percentage: 30, name: 'Background' },
      ],
      isPublic: false,
    });

    const saved = await pattern.save();

    res.json({
      success: true,
      patternId: saved._id,
      svgData,
      prompt,
      style,
      complexity,
      category,
      estimatedTime: `${complexity * 15} minutes`,
      symmetry: 'Radial-8',
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('Generation error:', error);
    res.status(500).json({ error: 'Generation failed', message: error.message });
  }
};

// GET /api/generator/prompts - suggested prompts
exports.getSuggestedPrompts = async (req, res) => {
  const prompts = [
    { text: 'Peacock-themed kolam for Pongal festival', style: 'Traditional', complexity: 4 },
    { text: 'Simple 5x5 dot kolam with lotus motifs', style: 'Traditional', complexity: 2 },
    { text: 'Modern geometric kolam with star patterns', style: 'Modern', complexity: 3 },
    { text: 'Navratri special kolam with floral border', style: 'Festival', complexity: 4 },
    { text: 'Beginner 3x3 pulli kolam', style: 'Traditional', complexity: 1 },
    { text: 'Intricate sikku kolam with 9x9 grid', style: 'Traditional', complexity: 5 },
    { text: 'Diwali rangoli with diyas and flowers', style: 'Festival', complexity: 3 },
    { text: 'Fusion kolam with mandala elements', style: 'Fusion', complexity: 4 },
  ];
  res.json(prompts);
};
