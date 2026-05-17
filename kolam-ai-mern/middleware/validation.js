const { body, validationResult } = require('express-validator');

exports.validatePattern = [
  body('name').optional().trim().isLength({ min: 1, max: 100 }).withMessage('Name must be 1-100 characters'),
  body('category').optional().isIn(['Pulli Kolam', 'Sikku Kolam', 'Freehand', 'Padi Kolam', 'Mixed']).withMessage('Invalid category'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

exports.validateGenerator = [
  body('prompt').trim().isLength({ min: 3, max: 200 }).withMessage('Prompt must be 3-200 characters'),
  body('complexity').optional().isInt({ min: 1, max: 5 }).withMessage('Complexity must be 1-5'),
  body('style').optional().isString().withMessage('Style must be a string'),
  (req, res, next) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }
    next();
  }
];

exports.validateId = [
  (req, res, next) => {
    const id = req.params.id;
    if (!id.match(/^[0-9a-fA-F]{24}$/)) {
      return res.status(400).json({ error: 'Invalid ID format' });
    }
    next();
  }
];
