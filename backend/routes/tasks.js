const express = require('express');
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');
const { body, validationResult, query } = require('express-validator');

const router = express.Router();

// @desc    Get all tasks with filtering
// @route   GET /api/tasks
// @access  Private
router.get('/', protect, [
  // Query validation
  query('status').optional().isIn(['pending', 'in_progress', 'completed', 'posted', 'canceled']),
  query('type').optional().isIn(['post', 'video', 'project']),
  query('userId').optional().isMongoId(),
  query('projectId').optional().isMongoId()
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: errors.array()
      });
    }

    const { status, type, userId, projectId, search, startDate, endDate } = req.query;
    
    // Build query
    let query = {};
    
    // Regular users can only see their own tasks
    if (req.user.role === 'team_member') {
      query.assignedTo = req.user.id;
    } else {
      // Admins can filter by user
      if (userId) {
        query.assignedTo = userId;
      }
    }
    
    // Apply filters
    if (status) query.status = status;
    if (type) query.type = type;
    if (projectId) query.project = projectId;
    
    // Date range filtering
    if (startDate || endDate) {
      query.targetDate = {};
      if (startDate) query.targetDate.$gte = new Date(startDate);
      if (endDate) query.targetDate.$lte = new Date(endDate);
    }
    
    // Search functionality
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }
    
    // Execute query with population
    const tasks = await Task.find(query)
      .populate('assignedTo', 'username email profile')
      .populate('assignedBy', 'username email')
      .populate('project', 'name')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: tasks.length,
      data: tasks
    });
  } catch (error) {
    console.error('Get tasks error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching tasks'
    });
  }
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const task = await Task.findById(req.params.id)
      .populate('assignedTo', 'username email profile')
      .populate('assignedBy', 'username email')
      .populate('project', 'name description')
      .populate('notes.addedBy', 'username');
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    // Check if user has access to this task
    if (req.user.role === 'team_member' && task.assignedTo._id.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this task'
      });
    }
    
    res.json({
      success: true,
      data: task
    });
  } catch (error) {
    console.error('Get task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching task'
    });
  }
});

// @desc    Create new task
// @route   POST /api/tasks
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('title').notEmpty().withMessage('Title is required'),
  body('description').notEmpty().withMessage('Description is required'),
  body('type').isIn(['post', 'video', 'project']).withMessage('Invalid task type'),
  body('assignedTo').isMongoId().withMessage('Invalid assigned user ID'),
  body('targetDate').isISO8601().withMessage('Invalid target date')
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { title, description, type, assignedTo, targetDate, project, priority, estimatedHours, tags } = req.body;
    
    // Create task
    const task = await Task.create({
      title,
      description,
      type,
      assignedTo,
      assignedBy: req.user.id,
      targetDate: new Date(targetDate),
      project,
      priority,
      estimatedHours,
      tags
    });
    
    // Populate the created task
    const populatedTask = await Task.findById(task._id)
      .populate('assignedTo', 'username email')
      .populate('assignedBy', 'username email');
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(assignedTo).emit('taskCreated', populatedTask);
    
    res.status(201).json({
      success: true,
      message: 'Task created successfully',
      data: populatedTask
    });
  } catch (error) {
    console.error('Create task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating task'
    });
  }
});

// @desc    Update task
// @route   PUT /api/tasks/:id
// @access  Private
router.put('/:id', protect, [
  body('status').optional().isIn(['pending', 'in_progress', 'completed', 'posted', 'canceled']),
  body('progress').optional().isInt({ min: 0, max: 100 }),
  body('targetDate').optional().isISO8601()
], async (req, res) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    // Check authorization
    if (req.user.role === 'team_member' && 
        task.assignedTo.toString() !== req.user.id && 
        task.assignedBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task'
      });
    }
    
    // Update fields
    const updateFields = req.body;
    
    // If status is being updated to completed/posted, set progress to 100
    if (updateFields.status && ['completed', 'posted'].includes(updateFields.status)) {
      updateFields.progress = 100;
    }
    
    // If progress is being set to 100, update status to completed
    if (updateFields.progress === 100 && !updateFields.status) {
      updateFields.status = 'completed';
    }
    
    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      updateFields,
      { new: true, runValidators: true }
    )
    .populate('assignedTo', 'username email')
    .populate('assignedBy', 'username email');
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(updatedTask.assignedTo._id).emit('taskUpdated', updatedTask);
    
    res.json({
      success: true,
      message: 'Task updated successfully',
      data: updatedTask
    });
  } catch (error) {
    console.error('Update task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating task'
    });
  }
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found'
      });
    }
    
    await Task.findByIdAndDelete(req.params.id);
    
    // Emit real-time update
    const io = req.app.get('io');
    io.to(task.assignedTo).emit('taskDeleted', { taskId: req.params.id });
    
    res.json({
      success: true,
      message: 'Task deleted successfully'
    });
  } catch (error) {
    console.error('Delete task error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting task'
    });
  }
});

module.exports = router;