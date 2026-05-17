const express = require('express');
const router = express.Router();
const { validateGenerator } = require('../middleware/validation');
const { generatePattern, getSuggestedPrompts } = require('../controllers/generatorController');

router.post('/generate', validateGenerator, generatePattern);
router.get('/prompts', getSuggestedPrompts);

module.exports = router;
