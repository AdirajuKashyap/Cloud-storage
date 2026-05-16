const express = require('express');
const { protect } = require('../middleware/authMiddleware');
const {
    createShareLink,
    getSharedFile,
    viewSharedFile,
    downloadSharedFile
} = require('../controllers/shareController');

const router = express.Router();

router.get('/:token', getSharedFile);
router.get('/:token/view', viewSharedFile);
router.get('/:token/download', downloadSharedFile);

router.post('/', protect, createShareLink);

module.exports = router;