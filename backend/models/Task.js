const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    title: {
        type: String,
        required: true,
    },
    inputText: {
        type: String,
        required: true,
    },
    operation: {
        type: String,
        enum: ['uppercase', 'lowercase', 'reverse string', 'word count'],
        required: true,
    },
    status: {
        type: String,
        enum: ['pending', 'running', 'success', 'failed'],
        default: 'pending',
    },
    result: {
        type: mongoose.Schema.Types.Mixed,
        default: null,
    },
    logs: {
        type: [String],
        default: [],
    },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);
