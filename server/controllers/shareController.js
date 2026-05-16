const Share = require('../models/Share');
const File = require('../models/File');
const apiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');
const crypto = require('crypto');

const createShareLink = async (req, res, next) => {
    try {
        const { fileId, permission, expiresAt } = req.body;

        const file = await File.findOne({ _id: fileId, userId: req.user._id });
        if (!file) return next(new ApiError(404, 'File not found'));

        const linkToken = crypto.randomBytes(32).toString('hex');

        const share = await Share.create({
            fileId,
            linkToken,
            permission: permission || 'view',
            expiresAt: expiresAt || null,
            sharedBy: req.user._id
        });

        return apiResponse(res, 201, 'Share link created', {
            share,
            shareUrl: `${process.env.FRONTEND_URL}/share/${linkToken}`
        });
    } catch (error) {
        next(error);
    }
};

const axios = require('axios');

const getSharedFile = async (req, res, next) => {
    try {
        const { token } = req.params;

        const share = await Share.findOne({ linkToken: token }).populate('fileId');
        if (!share) return next(new ApiError(404, 'Invalid or expired link'));

        if (share.expiresAt && share.expiresAt < new Date()) {
            return next(new ApiError(403, 'This link has expired'));
        }

        return apiResponse(res, 200, 'Shared file fetched', {
            file: share.fileId,
            permission: share.permission
        });
    } catch (error) {
        next(error);
    }
};

const viewSharedFile = async (req, res, next) => {
    try {
        const { token } = req.params;
        const share = await Share.findOne({ linkToken: token }).populate('fileId');
        if (!share) return next(new ApiError(404, 'Invalid link'));
        const file = share.fileId;
        const auth = Buffer.from(`${process.env.CLOUDINARY_API_KEY}:${process.env.CLOUDINARY_API_SECRET}`).toString('base64');

        const response = await axios({
            method: 'GET',
            url: file.url,
            responseType: 'stream',
            headers: { 'Authorization': `Basic ${auth}` }
        });

        res.setHeader('Content-Disposition', 'inline');
        res.setHeader('Content-Type', file.type || 'application/octet-stream');
        response.data.pipe(res);
    } catch (error) {
        next(error);
    }
};

const downloadSharedFile = async (req, res, next) => {
    try {
        const { token } = req.params;
        const share = await Share.findOne({ linkToken: token }).populate('fileId');
        if (!share) return next(new ApiError(404, 'Invalid link'));
        const file = share.fileId;
        const auth = Buffer.from(`${process.env.CLOUDINARY_API_KEY}:${process.env.CLOUDINARY_API_SECRET}`).toString('base64');

        const response = await axios({
            method: 'GET',
            url: file.url,
            responseType: 'stream',
            headers: { 'Authorization': `Basic ${auth}` }
        });

        res.setHeader('Content-Disposition', `attachment; filename="${file.fileName}"`);
        res.setHeader('Content-Type', file.type || 'application/octet-stream');
        response.data.pipe(res);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    createShareLink,
    getSharedFile,
    viewSharedFile,
    downloadSharedFile
};