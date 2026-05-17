const express = require('express');
const router = express.Router();
const { getGallery, shareToGallery } = require('../controllers/galleryController');

router.get('/', getGallery);
router.post('/share/:id', shareToGallery);

module.exports = router;
