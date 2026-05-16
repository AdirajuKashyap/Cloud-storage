const mongoose = require('mongoose');

const shareSchema = new mongoose.Schema({
    fileId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
        required: true
    },
    linkToken: {
        type: String,
        required: true,
        unique: true
    },
    permission: {
        type: String,
        enum: ['view', 'edit'],
        default: 'view'
    },
    expiresAt: {
        type: Date,
        default: null
    },
    sharedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true
});

const Share = mongoose.model('Share', shareSchema);

module.exports = Share;