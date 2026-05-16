const Activity = require('../models/Activity');
const apiResponse = require('../utils/apiResponse');

const getActivities = async (req, res, next) => {
    try {
        const activities = await Activity.find({ userId: req.user._id })
            .sort({ createdAt: -1 })
            .limit(50);
        return apiResponse(res, 200, 'Activities fetched', activities);
    } catch (error) {
        next(error);
    }
};

module.exports = {
    getActivities
};