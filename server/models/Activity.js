const mongoose = require('mongoose');

const activitySchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    },
    action: {
        type: String,
        enum: ['UPLOAD', 'DELETE', 'RENAME', 'MOVE', 'SHARE', 'DOWNLOAD', 'RESTORE', 'DELETE_PERMANENT'],
        required: true
    },
    resourceType: {
        type: String,
        enum: ['FILE', 'FOLDER'],
        required: true
    },
    resourceName: {
        type: String,
        required: true
    },
    details: {
        type: String
    }
}, {
    timestamps: true
});

const Activity = mongoose.model('Activity', activitySchema);

module.exports = Activity;