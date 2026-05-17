const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { runAnalysis, getHistory, getStats, generateSteps, analyzeGrid } = require('../controllers/analysisController');

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname.replace(/\s/g, '_')),
});

const upload = multer({
  storage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB
  fileFilter: (req, file, cb) => {
    const allowed = /jpeg|jpg|png|webp|heic/;
    const extname = allowed.test(path.extname(file.originalname).toLowerCase());
    const mimetype = allowed.test(file.mimetype);
    
    // Check both extension AND mimetype for security
    if (extname && mimetype) {
      cb(null, true);
    } else {
      cb(new Error('Only image files (JPEG, PNG, WEBP, HEIC) are allowed'));
    }
  },
});

router.post('/run', upload.single('image'), runAnalysis);
router.post('/detect', upload.single('image'), runAnalysis); // Alias for frontend
router.post('/preprocess', upload.single('image'), runAnalysis); // Alias for frontend
router.post('/generate-steps', upload.single('image'), generateSteps);
router.post('/grid', upload.single('image'), analyzeGrid);
router.get('/history', getHistory);
router.get('/stats', getStats);

module.exports = router;
