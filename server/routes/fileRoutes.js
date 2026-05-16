const express = require('express');
const {
    uploadFile,
    getFiles,
    deleteFile,
    renameFile,
    searchFiles,
    moveFile,
    getStorageStats,
    toggleStarFile,
    downloadFile,
    viewFile,
    getSignedUrl,
    restoreFile,
    permanentDeleteFile,
    shareFileWithUser
} = require('../controllers/fileController');
const { protect } = require('../middleware/authMiddleware');
const { upload } = require('../services/cloudinaryService');

const router = express.Router();

router.use(protect);

router.post('/upload', upload.single('file'), uploadFile);
router.get('/', getFiles);
router.get('/search', searchFiles);
router.get('/stats', getStorageStats);
router.get('/download/:id', downloadFile);
router.get('/view/:id', viewFile);
router.get('/signed-url/:id', getSignedUrl);
router.post('/share/:id', shareFileWithUser);
router.patch('/:id', renameFile);
router.patch('/star/:id', toggleStarFile);
router.patch('/move/:id', moveFile);
router.patch('/restore/:id', restoreFile);
router.delete('/permanent/:id', permanentDeleteFile);
router.delete('/:id', deleteFile);

module.exports = router;