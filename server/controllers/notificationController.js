const Notification = require('../models/Notification');
const apiResponse = require('../utils/apiResponse');
const ApiError = require('../utils/apiError');

const getNotifications = async (req, res, next) => {
    try {
        const notifications = await Notification.find({ recipient: req.user._id })
            .sort({ createdAt: -1 })
            .limit(20)
            .populate('sender', 'name email avatar');

        return apiResponse(res, 200, 'Notifications fetched successfully', notifications);
    } catch (error) {
        next(error);
    }
};

const markAsRead = async (req, res, next) => {
    try {
        const { id } = req.params;
        const notification = await Notification.findOneAndUpdate(
            { _id: id, recipient: req.user._id },
            { isRead: true },
            { new: true }
        );

        if (!notification) return next(new ApiError(404, 'Notification not found'));

        return apiResponse(res, 200, 'Notification marked as read', notification);
    } catch (error) {
        next(error);
    }
};

const markAllAsRead = async (req, res, next) => {
    try {
        await Notification.updateMany(
            { recipient: req.user._id, isRead: false },
            { isRead: true }
        );

        return apiResponse(res, 200, 'All notifications marked as read');
    } catch (error) {
        next(error);
    }
};

const deleteNotification = async (req, res, next) => {
    try {
        const { id } = req.params;
        const notification = await Notification.findOneAndDelete({ _id: id, recipient: req.user._id });

        if (!notification) return next(new ApiError(404, 'Notification not found'));

        return apiResponse(res, 200, 'Notification deleted successfully');
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getNotifications,
    markAsRead,
    markAllAsRead,
    deleteNotification
};