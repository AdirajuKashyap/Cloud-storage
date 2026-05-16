const axios = require('axios');
const File = require('../models/File');
const Folder = require('../models/Folder');
const apiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const Activity = require('../models/Activity');
const Notification = require('../models/Notification');
const { cloudinary } = require('../services/cloudinaryService');

const uploadFile = async (req, res, next) => {
    try {
        if (!req.file) {
            return next(new ApiError(400, 'Please upload a file'));
        }

        const { folderId } = req.body;
        const fileUrl = req.file.path || req.file.secure_url;

        const file = await File.create({
            fileName: req.file.originalname,
            url: fileUrl,
            publicId: req.file.filename,
            type: req.file.mimetype,
            size: req.file.size,
            userId: req.user._id,
            folderId: folderId || null
        });

        await Activity.create({
            userId: req.user._id,
            action: 'UPLOAD',
            resourceType: 'FILE',
            resourceName: file.fileName,
            details: `Uploaded file ${file.fileName}`
        });

        if (req.app.get('io')) {
            req.app.get('io').to(req.user._id.toString()).emit('file_uploaded', file);
        }

        return apiResponse(res, 201, 'File uploaded successfully', file);
    } catch (error) {
        next(error);
    }
};

const getFiles = async (req, res, next) => {
    try {
        const { folderId } = req.query;
        const query = {
            userId: req.user._id,
            folderId: folderId || null,
            isDeleted: false
        };

        const files = await File.find(query).sort({ createdAt: -1 });
        return apiResponse(res, 200, 'Files fetched successfully', files);
    } catch (error) {
        next(error);
    }
};

const deleteFile = async (req, res, next) => {
    try {
        const { id } = req.params;

        const file = await File.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { isDeleted: true },
            { new: true }
        );

        if (!file) return next(new ApiError(404, 'File not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'DELETE',
            resourceType: 'FILE',
            resourceName: file.fileName,
            details: `Deleted file ${file.fileName}`
        });

        if (req.app.get('io')) {
            req.app.get('io').to(req.user._id.toString()).emit('item_deleted', { id, type: 'File' });
        }

        return apiResponse(res, 200, 'File moved to trash');
    } catch (error) {
        next(error);
    }
};

const renameFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { fileName } = req.body;

        const file = await File.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { fileName },
            { new: true }
        );

        if (!file) return next(new ApiError(404, 'File not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'RENAME',
            resourceType: 'FILE',
            resourceName: fileName,
            details: `Renamed file to ${fileName}`
        });

        return apiResponse(res, 200, 'File renamed successfully', file);
    } catch (error) {
        next(error);
    }
};

const moveFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { folderId } = req.body;

        const file = await File.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { folderId: folderId || null },
            { new: true }
        );

        if (!file) return next(new ApiError(404, 'File not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'MOVE',
            resourceType: 'FILE',
            resourceName: file.fileName,
            details: `Moved file ${file.fileName} to new folder`
        });

        return apiResponse(res, 200, 'File moved successfully', file);
    } catch (error) {
        next(error);
    }
};

const getStorageStats = async (req, res, next) => {
    try {
        const stats = await File.aggregate([
            { $match: { userId: req.user._id, isDeleted: false } },
            { $group: {
                _id: null,
                totalSize: { $sum: "$size" },
                count: { $sum: 1 },
                types: { $push: "$type" }
            }}
        ]);

        const result = stats[0] || { totalSize: 0, count: 0, types: [] };
        const breakdown = await File.aggregate([
            { $match: { userId: req.user._id, isDeleted: false } },
            { $group: {
                _id: "$type",
                size: { $sum: "$size" },
                count: { $sum: 1 }
            }}
        ]);

        return apiResponse(res, 200, 'Storage stats fetched', {
            totalSize: result.totalSize,
            count: result.count,
            breakdown
        });
    } catch (error) {
        next(error);
    }
};

const searchFiles = async (req, res, next) => {
    try {
        const { q } = req.query;
        if (!q) return apiResponse(res, 400, 'Search query is required');

        const folders = await Folder.find({
            userId: req.user._id,
            name: { $regex: q, $options: 'i' },
            isDeleted: false
        });

        const files = await File.find({
            userId: req.user._id,
            fileName: { $regex: q, $options: 'i' },
            isDeleted: false
        }).sort({ createdAt: -1 });

        return apiResponse(res, 200, 'Search results fetched', { folders, files });
    } catch (error) {
        next(error);
    }
};

const toggleStarFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const file = await File.findOne({ _id: id, userId: req.user._id });
        if (!file) return apiResponse(res, 404, 'File not found');
        file.isStarred = !file.isStarred;
        await file.save();

        return apiResponse(res, 200, `File ${file.isStarred ? 'starred' : 'unstarred'}`, file);
    } catch (error) {
        next(error);
    }
};

const downloadFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const file = await File.findOne({
            _id: id,
            $or: [
                { userId: req.user._id },
                { 'sharedWith.user': req.user._id }
            ]
        });

        if (!file) return next(new ApiError(404, 'File not found or access denied'));

        console.log(`[PROXY] Streaming download for: ${file.fileName}`);

        const auth = Buffer.from(`${process.env.CLOUDINARY_API_KEY}:${process.env.CLOUDINARY_API_SECRET}`).toString('base64');

        const response = await axios({
            method: 'GET',
            url: file.url,
            responseType: 'stream',
            timeout: 15000,
            headers: {
                'Authorization': `Basic ${auth}`
            }
        });

        let contentType = file.type;
        if (file.fileName.toLowerCase().endsWith('.pdf')) {
            contentType = 'application/pdf';
        }

        res.setHeader('Content-Disposition', `attachment; filename="${file.fileName}"`);
        res.setHeader('Content-Type', contentType);
        response.data.pipe(res);
        response.data.on('error', (err) => {
            console.error(`[PROXY STREAM ERROR] ${err.message}`);
            if (!res.headersSent) res.status(500).send('Stream error');
        });
    } catch (error) {
        console.error(`[PROXY FATAL] ${error.message} - URL: ${error.config?.url}`);
        next(new ApiError(error.response?.status || 500, `Cloudinary access failed: ${error.message}`));
    }
};

const viewFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const file = await File.findOne({
            _id: id,
            $or: [
                { userId: req.user._id },
                { 'sharedWith.user': req.user._id }
            ]
        });

        if (!file) return next(new ApiError(404, 'File not found or access denied'));

        console.log(`[PROXY] Streaming view for: ${file.fileName}`);

        const auth = Buffer.from(`${process.env.CLOUDINARY_API_KEY}:${process.env.CLOUDINARY_API_SECRET}`).toString('base64');

        const response = await axios({
            method: 'GET',
            url: file.url,
            responseType: 'stream',
            timeout: 10000,
            headers: {
                'Authorization': `Basic ${auth}`
            }
        });

        let contentType = file.type;
        if (file.fileName.toLowerCase().endsWith('.pdf')) {
            contentType = 'application/pdf';
        }

        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Content-Type', contentType);
        response.data.pipe(res);

        response.data.on('error', (err) => {
            console.error(`[PROXY STREAM ERROR] ${err.message}`);
            if (!res.headersSent) res.status(500).send('Stream error');
        });
    } catch (error) {
        console.error(`[PROXY FATAL] ${error.message} - URL: ${error.config?.url}`);
        next(new ApiError(error.response?.status || 500, `Cloudinary access failed: ${error.message}`));
    }
};

const getSignedUrl = async (req, res, next) => {
    try {
        const { id } = req.params;
        const file = await File.findOne({ _id: id, userId: req.user._id });

        if (!file) return next(new ApiError(404, 'File not found'));

        const cloudinary = require('cloudinary').v2;
        let resourceType = 'raw';
        if (file.type.startsWith('image')) resourceType = 'image';
        else if (file.type.startsWith('video')) resourceType = 'video';

        const signedUrl = cloudinary.url(file.publicId, {
            sign_url: true,
            secure: true,
            resource_type: resourceType,
            expires_at: Math.floor(Date.now() / 1000) + (60 * 60)
        });

        res.status(200).json({
            status: 'success',
            signedUrl: signedUrl
        });
    } catch (error) {
        console.error('[SIGNING ERROR]', error);
        next(error);
    }
};

const permanentDeleteFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const file = await File.findOne({ _id: id, userId: req.user._id });

        if (!file) return next(new ApiError(404, 'File not found'));

        if (file.publicId) {
            let resourceType = 'raw';
            if (file.type.startsWith('image')) resourceType = 'image';
            else if (file.type.startsWith('video')) resourceType = 'video';
            await cloudinary.uploader.destroy(file.publicId, { resource_type: resourceType });
        }

        await File.deleteOne({ _id: id });

        await Activity.create({
            userId: req.user._id,
            action: 'DELETE_PERMANENT',
            resourceType: 'FILE',
            resourceName: file.fileName,
            details: `Permanently deleted file ${file.fileName}`
        });

        return apiResponse(res, 200, 'File deleted permanently');
    } catch (error) {
        next(error);
    }
};

const restoreFile = async (req, res, next) => {
    try {
        const { id } = req.params;
        const file = await File.findOneAndUpdate(
            { _id: id, userId: req.user._id },
            { isDeleted: false },
            { new: true }
        );

        if (!file) return next(new ApiError(404, 'File not found'));

        await Activity.create({
            userId: req.user._id,
            action: 'RESTORE',
            resourceType: 'FILE',
            resourceName: file.fileName,
            details: `Restored file ${file.fileName}`
        });

        return apiResponse(res, 200, 'File restored successfully', file);
    } catch (error) {
        next(error);
    }
};

const shareFileWithUser = async (req, res, next) => {
    try {
        const { id } = req.params;
        const { email, permission } = req.body;

        const User = require('../models/User');
        const recipient = await User.findOne({ email });
        if (!recipient) return next(new ApiError(404, 'User not found'));

        if (recipient._id.equals(req.user._id)) {
            return next(new ApiError(400, 'Cannot share with yourself'));
        }

        const file = await File.findOne({ _id: id, userId: req.user._id });
        if (!file) return next(new ApiError(404, 'File not found'));

        const alreadyShared = file.sharedWith.find(s => s.user.equals(recipient._id));
        if (alreadyShared) {
            alreadyShared.permission = permission || 'view';
        } else {
            file.sharedWith.push({ user: recipient._id, permission: permission || 'view' });
        }

        await file.save();

        await Activity.create({
            userId: req.user._id,
            action: 'SHARE',
            resourceType: 'FILE',
            resourceName: file.fileName,
            details: `Shared file with ${recipient.email}`
        });

        console.log(`[SHARE] Creating notification for user: ${recipient.email}`);
        const notification = await Notification.create({
            recipient: recipient._id,
            sender: req.user._id,
            type: 'SHARE_FILE',
            message: `${req.user.name} shared a file with you: ${file.fileName}`,
            link: `/shared`
        });

        if (req.app.get('io')) {
            console.log(`[SOCKET] Emitting new_notification to user: ${recipient._id}`);
            const populatedNotification = await notification.populate('sender', 'name email avatar');
            req.app.get('io').to(recipient._id.toString()).emit('new_notification', populatedNotification);
        } else {
            console.warn('[SOCKET] IO instance not found in app');
        }

        return apiResponse(res, 200, 'File shared successfully', file);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadFile,
    getFiles,
    deleteFile,
    renameFile,
    moveFile,
    getStorageStats,
    toggleStarFile,
    searchFiles,
    downloadFile,
    viewFile,
    getSignedUrl,
    restoreFile,
    permanentDeleteFile,
    shareFileWithUser
};