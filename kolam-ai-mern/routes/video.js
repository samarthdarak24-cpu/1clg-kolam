const express = require('express');
const router = express.Router();
const { generateVideo, getJobStatus } = require('../controllers/videoController');

router.post('/generate', generateVideo);
router.get('/status/:jobId', getJobStatus);

module.exports = router;
