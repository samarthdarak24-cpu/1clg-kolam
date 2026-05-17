const express = require('express');
const router = express.Router();
const {
  getDrawings, getDrawingById, createDrawing, updateDrawing, deleteDrawing
} = require('../controllers/drawingController');

router.get('/', getDrawings);
router.get('/:id', getDrawingById);
router.post('/', createDrawing);
router.put('/:id', updateDrawing);
router.delete('/:id', deleteDrawing);

module.exports = router;
