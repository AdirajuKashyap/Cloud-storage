const Folder = require('../models/Folder');
const File = require('../models/File');
const apiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const Activity = require('../models/Activity');
const User = require('../models/User');
const Notification = require('../models/Notification');

const createFolder = async (req, res, next) => {
    try {
        const { name, parentFolder } = req.body;

        const folder = await Folder.create({
            name,
            parentFolder: parentFolder || null,
            userId: req.user._id
        });

        await Activity.create({
            userId: req.user._id,
            action: 'UPLOAD',
            resourceType: 'FOLDER',
            resourceName: name,
            details: `Created folder ${name}`
        });

        if (req.app.get('io')) {
            req.app.get('io').to(req.user._id.toString()).emit('folder_created', folder);
        }

        return apiResponse(res, 201, 'Folder created successfully', folder);
    } catch (error) {
        next(error);
    }
};

const getFolders = async (req, res, next) => {
    try {
        const { parentFolder, showTrash } = req.query;
        const isDeleted = showTrash === 'true';
        const userId = req.user._id;

        if (parentFolder) {
            const folder = await Folder.findOne({ _id: parentFolder });
            if (!folder) return next(new ApiError(404, 'Folder not found'));

            const isOwner = folder.userId.equals(userId);
            const isShared = folder.sharedWith.some(s => s.user.equals(userId));

            if (!isOwner && !isShared) {
                return next(new ApiError(403, 'Access denied to this folder'));
            }

            const folders = await Folder.find({ parentFolder, isDeleted: false }).sort({ createdAt: -1 });
            const files = await File.find({ folderId: parentFolder, isDeleted: false }).sort({ createdAt: -1 });
            return apiResponse(res, 200, 'Folder content fetched', { folders, files });
        }
        let folderQuery = { userId, isDeleted };
        let fileQuery = { userId, isDeleted };

        if (req.query.view === 'recent') {
            const folders = await Folder.find({ userId, isDeleted: false }).sort({ updatedAt: -1 }).limit(10);
            const files = await File.find({ userId, isDeleted: false }).sort({ updatedAt: -1 }).limit(20);
            return apiResponse(res, 200, 'Recent items fetched', { folders, files });
        }

        if (!isDeleted) {
            folderQuery.parentFolder = null;
            fileQuery.folderId = null;
        }

        const folders = await Folder.find(folderQuery).sort({ createdAt: -1 });
        const files = await File.find(fileQuery).sort({ createdAt: -1 });

        return apiResponse(res, 200, 'Data fetched successfully', { folders, files });
    } catch (error) {
        next(error);
    }
};

const renameFolder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { name } = req.body;

        const folder = await Folder.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { name },
            { new: true }
        );

        if (!folder) return next(new ApiError(404, 'Folder not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'RENAME',
            resourceType: 'FOLDER',
            resourceName: name,
            details: `Renamed folder to ${name}`
        });

        return apiResponse(res, 200, 'Folder renamed successfully', folder);
    } catch (error) {
        next(error);
    }
};

const deleteFolder = async (req, res, next) => {
    try {
        const { id } = req.params;

        const folder = await Folder.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { isDeleted: true },
            { new: true }
        );

        if (!folder) return next(new ApiError(404, 'Folder not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'DELETE',
            resourceType: 'FOLDER',
            resourceName: folder.name,
            details: `Deleted folder ${folder.name}`
        });

        if (req.app.get('io')) {
            req.app.get('io').to(req.user._id.toString()).emit('item_deleted', { id, type: 'Folder' });
        }

        return apiResponse(res, 200, 'Folder moved to trash');
    } catch (error) {
        next(error);
    }
};

const getSharedWithMe = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const folders = await Folder.find({
            'sharedWith.user': userId,
            isDeleted: false
        }).sort({ createdAt: -1 });

        const files = await File.find({
            'sharedWith.user': userId,
            isDeleted: false
        }).sort({ createdAt: -1 });

        return apiResponse(res, 200, 'Shared items fetched', { folders, files });
    } catch (error) {
        next(error);
    }
};

const moveFolder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { parentFolder } = req.body;

        if (id === parentFolder) {
            return next(new ApiError(400, 'Cannot move folder into itself'));
        }

        const folder = await Folder.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { parentFolder: parentFolder || null },
            { new: true }
        );

        if (!folder) return next(new ApiError(404, 'Folder not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'MOVE',
            resourceType: 'FOLDER',
            resourceName: folder.name,
            details: `Moved folder ${folder.name}`
        });

        return apiResponse(res, 200, 'Folder moved successfully', folder);
    } catch (error) {
        next(error);
    }
};

const toggleStarFolder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const folder = await Folder.findOne({ _id: id, userId: req.user._id });
        if (!folder) return apiResponse(res, 404, 'Folder not found');
        folder.isStarred = !folder.isStarred;
        await folder.save();

        return apiResponse(res, 200, `Folder ${folder.isStarred ? 'starred' : 'unstarred'}`, folder);
    } catch (error) {
        next(error);
    }
};

const getStarredItems = async (req, res, next) => {
    try {
        const userId = req.user._id;
        const folders = await Folder.find({
            userId,
            isStarred: true,
            isDeleted: false
        }).sort({ createdAt: -1 });

        const files = await File.find({
            userId,
            isStarred: true,
            isDeleted: false
        }).sort({ createdAt: -1 });

        return apiResponse(res, 200, 'Starred items fetched', { folders, files });
    } catch (error) {
        next(error);
    }
};

const permanentDeleteFolder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const folder = await Folder.findOne({ _id: id, userId: req.user._id });

        if (!folder) return next(new ApiError(404, 'Folder not found'));

        await Folder.deleteOne({ _id: id });

        await Activity.create({
            userId: req.user._id,
            action: 'DELETE_PERMANENT',
            resourceType: 'FOLDER',
            resourceName: folder.name,
            details: `Permanently deleted folder ${folder.name}`
        });

        return apiResponse(res, 200, 'Folder deleted permanently');
    } catch (error) {
        next(error);
    }
};

const restoreFolder = async (req, res, next) => {
    try {
        const { id } = req.params;
        const folder = await Folder.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { isDeleted: false },
            { new: true }
        );

        if (!folder) return next(new ApiError(404, 'Folder not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'RESTORE',
            resourceType: 'FOLDER',
            resourceName: folder.name,
            details: `Restored folder ${folder.name}`
        });

        return apiResponse(res, 200, 'Folder restored successfully', folder);
    } catch (error) {
        next(error);
    }
};

const shareFolderWithUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { email, permission } = req.body;

        const recipient = await User.findOne({ email });
        if (!recipient) return next(new ApiError(404, 'User not found'));

        if (recipient._id.equals(req.user._id)) {
            return next(new ApiError(400, 'Cannot share with yourself'));
        }

        const folder = await Folder.findOne({ _id: id, userId: req.user._id });
        if (!folder) return next(new ApiError(404, 'Folder not found'));

        const alreadyShared = folder.sharedWith.find(s => s.user.equals(recipient._id));
        if (alreadyShared) {
            alreadyShared.permission = permission || 'view';
        } else {
            folder.sharedWith.push({ user: recipient._id, permission: permission || 'view' });
        }

        await folder.save();

        await Activity.create({
            userId: req.user._id,
            action: 'SHARE',
            resourceType: 'FOLDER',
            resourceName: folder.name,
            details: `Shared folder with ${recipient.email}`
        });

        console.log(`[SHARE] Creating notification for folder user: ${recipient.email}`);
        const notification = await Notification.create({
            recipient: recipient._id,
            sender: req.user._id,
            type: 'SHARE_FOLDER',
            message: `${req.user.name} shared a folder with you: ${folder.name}`,
            link: `/shared`
        });

        if (req.app.get('io')) {
            console.log(`[SOCKET] Emitting new_notification to user: ${recipient._id}`);
            const populatedNotification = await notification.populate('sender', 'name email avatar');
            req.app.get('io').to(recipient._id.toString()).emit('new_notification', populatedNotification);
        } else {
            console.warn('[SOCKET] IO instance not found in app');
        }

        return apiResponse(res, 200, 'Folder shared successfully', folder);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createFolder,
    getFolders,
    renameFolder,
    deleteFolder,
    moveFolder,
    getSharedWithMe,
    toggleStarFolder,
    getStarredItems,
    restoreFolder,
    permanentDeleteFolder,
    shareFolderWithUser
};