const express = require('express');
const router = express.Router();
const Task = require('../models/Task');
const auth = require('../middleware/auth');
const redisClient = require('../redisClient');

// Create a new task
router.post('/', auth, async (req, res) => {
    try {
        const { title, inputText, operation } = req.body;

        if (!title || !inputText || !operation) {
            return res.status(400).json({ error: 'Please provide title, inputText, and operation' });
        }

        const validOperations = ['uppercase', 'lowercase', 'reverse string', 'word count'];
        if (!validOperations.includes(operation)) {
            return res.status(400).json({ error: 'Invalid operation' });
        }

        // Create a pending task in MongoDB
        const newTask = new Task({
            user: req.user,
            title,
            inputText,
            operation,
            status: 'pending',
            logs: ['Task created and pending in queue.'],
        });

        const savedTask = await newTask.save();

        // Push task to Redis Queue
        const taskData = {
            taskId: savedTask._id.toString(),
            inputText,
            operation,
        };

        // LPUSH task to 'task_queue'
        await redisClient.lPush('task_queue', JSON.stringify(taskData));

        res.status(201).json(savedTask);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get all tasks for user
router.get('/', auth, async (req, res) => {
    try {
        const tasks = await Task.find({ user: req.user }).sort({ createdAt: -1 });
        res.json(tasks);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// Get specific task status/result
router.get('/:id', auth, async (req, res) => {
    try {
        const task = await Task.findOne({ _id: req.params.id, user: req.user });
        if (!task) {
            return res.status(404).json({ error: 'Task not found' });
        }
        res.json(task);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
