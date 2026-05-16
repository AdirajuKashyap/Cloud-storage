const express = require('express');
const { createFolder, getFolders, renameFolder, deleteFolder, moveFolder, getSharedWithMe, toggleStarFolder, getStarredItems, restoreFolder, permanentDeleteFolder, shareFolderWithUser } = require('../controllers/folderController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', createFolder);
router.get('/', getFolders);
router.get('/shared', getSharedWithMe);
router.get('/starred', getStarredItems);
router.patch('/:id', renameFolder);
router.patch('/star/:id', toggleStarFolder);
router.patch('/move/:id', moveFolder);
router.patch('/restore/:id', restoreFolder);
router.post('/share/:id', shareFolderWithUser);
router.delete('/permanent/:id', permanentDeleteFolder);
router.delete('/:id', deleteFolder);

module.exports = router;