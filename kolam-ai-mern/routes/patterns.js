const express = require('express');
const router = express.Router();
const { validatePattern, validateId } = require('../middleware/validation');
const {
  getPatterns, getPatternById, createPattern,
  updatePattern, deletePattern, likePattern, getCategories,
  getAcademicGestures, getAcademicDataset
} = require('../controllers/patternController');

router.get('/categories/list', getCategories);
router.get('/academic/gestures', getAcademicGestures);
router.get('/academic/dataset', getAcademicDataset);
router.get('/', getPatterns);
router.get('/:id', validateId, getPatternById);
router.post('/', validatePattern, createPattern);
router.put('/:id', validateId, validatePattern, updatePattern);
router.delete('/:id', validateId, deletePattern);
router.post('/:id/like', validateId, likePattern);

module.exports = router;
