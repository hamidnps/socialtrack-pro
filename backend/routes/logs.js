const express = require('express');
const DailyLog = require('../models/DailyLog');
const { protect, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @desc    Get daily logs with filtering
// @route   GET /api/logs
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const { userId, date, startDate, endDate } = req.query;
    
    let query = {};
    
    // Regular users can only see their own logs
    if (req.user.role === 'team_member') {
      query.userId = req.user.id;
    } else {
      // Admins can filter by user
      if (userId) {
        query.userId = userId;
      }
    }
    
    // Date filtering
    if (date) {
      const targetDate = new Date(date);
      targetDate.setHours(0, 0, 0, 0);
      const nextDate = new Date(targetDate);
      nextDate.setDate(nextDate.getDate() + 1);
      
      query.date = {
        $gte: targetDate,
        $lt: nextDate
      };
    } else if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    
    const logs = await DailyLog.find(query)
      .populate('userId', 'username email profile')
      .populate('activities.taskId', 'title type')
      .sort({ date: -1 });
    
    res.json({
      success: true,
      count: logs.length,
      data: logs
    });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching logs'
    });
  }
});

// @desc    Create or update daily log
// @route   POST /api/logs
// @access  Private
router.post('/', protect, [
  body('date').isISO8601().withMessage('Valid date is required'),
  body('activities').isArray().withMessage('Activities must be an array'),
  body('progressNotes').optional().isLength({ max: 1000 })
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: errors.array()
      });
    }

    const { date, activities, progressNotes, mood, challenges, achievements } = req.body;
    
    // Format date to remove time component
    const logDate = new Date(date);
    logDate.setHours(0, 0, 0, 0);
    
    // Check if log already exists for this date
    let log = await DailyLog.findOne({ 
      userId: req.user.id, 
      date: logDate 
    });
    
    const logData = {
      userId: req.user.id,
      date: logDate,
      activities: activities || [],
      progressNotes: progressNotes || '',
      mood: mood || 'good',
      challenges: challenges || [],
      achievements: achievements || []
    };
    
    if (log) {
      // Update existing log
      log = await DailyLog.findByIdAndUpdate(
        log._id,
        logData,
        { new: true, runValidators: true }
      );
    } else {
      // Create new log
      log = await DailyLog.create(logData);
    }
    
    const populatedLog = await DailyLog.findById(log._id)
      .populate('userId', 'username email')
      .populate('activities.taskId', 'title type');
    
    res.status(201).json({
      success: true,
      message: log ? 'Daily log updated successfully' : 'Daily log created successfully',
      data: populatedLog
    });
  } catch (error) {
    console.error('Create/Update log error:', error);
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'Daily log already exists for this date'
      });
    }
    res.status(500).json({
      success: false,
      message: 'Server error while saving daily log'
    });
  }
});

// @desc    Update daily log
// @route   PUT /api/logs/:id
// @access  Private
router.put('/:id', protect, async (req, res) => {
  try {
    const log = await DailyLog.findById(req.params.id);
    
    if (!log) {
      return res.status(404).json({
        success: false,
        message: 'Daily log not found'
      });
    }
    
    // Check authorization
    if (req.user.role === 'team_member' && log.userId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this log'
      });
    }
    
    const updatedLog = await DailyLog.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('userId', 'username email')
    .populate('activities.taskId', 'title type');
    
    res.json({
      success: true,
      message: 'Daily log updated successfully',
      data: updatedLog
    });
  } catch (error) {
    console.error('Update log error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating daily log'
    });
  }
});

module.exports = router;