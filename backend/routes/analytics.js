const express = require('express');
const Task = require('../models/Task');
const DailyLog = require('../models/DailyLog');
const User = require('../models/User');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// @desc    Get progress analytics
// @route   GET /api/analytics/progress
// @access  Private
router.get('/progress', protect, async (req, res) => {
  try {
    const { userId, startDate, endDate } = req.query;
    
    // Build match criteria
    let matchCriteria = {};
    
    if (req.user.role === 'team_member') {
      matchCriteria.assignedTo = req.user.id;
    } else if (userId) {
      matchCriteria.assignedTo = userId;
    }
    
    // Date filtering
    if (startDate || endDate) {
      matchCriteria.createdAt = {};
      if (startDate) matchCriteria.createdAt.$gte = new Date(startDate);
      if (endDate) matchCriteria.createdAt.$lte = new Date(endDate);
    }
    
    // Task status counts
    const statusCounts = await Task.aggregate([
      { $match: matchCriteria },
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    // Task type counts
    const typeCounts = await Task.aggregate([
      { $match: matchCriteria },
      { $group: { _id: '$type', count: { $sum: 1 } } }
    ]);
    
    // Weekly progress (last 7 days)
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const dayMatch = {
        ...matchCriteria,
        createdAt: { $gte: date, $lt: nextDate }
      };
      
      const completedTasks = await Task.countDocuments({
        ...dayMatch,
        status: 'completed'
      });
      
      const totalTasks = await Task.countDocuments(dayMatch);
      
      last7Days.push({
        date: date.toISOString().split('T')[0],
        completed: completedTasks,
        total: totalTasks,
        progress: totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0
      });
    }
    
    // Overdue tasks
    const overdueTasks = await Task.countDocuments({
      ...matchCriteria,
      targetDate: { $lt: new Date() },
      status: { $nin: ['completed', 'posted', 'canceled'] }
    });
    
    // User performance (for admins)
    let userPerformance = [];
    if (req.user.role === 'admin') {
      const users = await User.find({ role: 'team_member', isActive: true });
      
      userPerformance = await Promise.all(
        users.map(async (user) => {
          const userTasks = await Task.find({ assignedTo: user._id });
          const completedTasks = userTasks.filter(task => task.status === 'completed').length;
          
          return {
            userId: user._id,
            username: user.username,
            totalTasks: userTasks.length,
            completedTasks,
            completionRate: userTasks.length > 0 ? Math.round((completedTasks / userTasks.length) * 100) : 0
          };
        })
      );
    }
    
    // Daily activity summary (last 30 days)
    const last30Days = [];
    for (let i = 29; i >= 0; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);
      
      const nextDate = new Date(date);
      nextDate.setDate(nextDate.getDate() + 1);
      
      const logs = await DailyLog.find({
        userId: req.user.role === 'team_member' ? req.user.id : userId,
        date: { $gte: date, $lt: nextDate }
      });
      
      const totalHours = logs.reduce((sum, log) => sum + (log.totalHours || 0), 0);
      
      last30Days.push({
        date: date.toISOString().split('T')[0],
        totalHours: Math.round(totalHours * 10) / 10,
        logsCount: logs.length
      });
    }
    
    res.json({
      success: true,
      data: {
        statusCounts: statusCounts.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        typeCounts: typeCounts.reduce((acc, item) => {
          acc[item._id] = item.count;
          return acc;
        }, {}),
        weeklyProgress: last7Days,
        monthlyActivity: last30Days,
        overdueTasks,
        userPerformance: req.user.role === 'admin' ? userPerformance : undefined
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching analytics'
    });
  }
});

// @desc    Get dashboard summary
// @route   GET /api/analytics/summary
// @access  Private
router.get('/summary', protect, async (req, res) => {
  try {
    const userId = req.user.role === 'team_member' ? req.user.id : req.query.userId;
    
    // Task statistics
    const taskStats = await Task.aggregate([
      { $match: userId ? { assignedTo: userId } : {} },
      {
        $group: {
          _id: null,
          totalTasks: { $sum: 1 },
          completedTasks: { $sum: { $cond: [{ $in: ['$status', ['completed', 'posted']] }, 1, 0] } },
          inProgressTasks: { $sum: { $cond: [{ $eq: ['$status', 'in_progress'] }, 1, 0] } },
          pendingTasks: { $sum: { $cond: [{ $eq: ['$status', 'pending'] }, 1, 0] } },
          overdueTasks: {
            $sum: {
              $cond: [
                {
                  $and: [
                    { $lt: ['$targetDate', new Date()] },
                    { $not: { $in: ['$status', ['completed', 'posted', 'canceled']] } }
                  ]
                },
                1,
                0
              ]
            }
          }
        }
      }
    ]);
    
    // Today's activity
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    
    const todayLog = await DailyLog.findOne({
      userId: userId || req.user.id,
      date: { $gte: today, $lt: tomorrow }
    });
    
    // This week's completion rate
    const weekStart = new Date();
    weekStart.setDate(weekStart.getDate() - weekStart.getDay());
    weekStart.setHours(0, 0, 0, 0);
    
    const weekTasks = await Task.find({
      assignedTo: userId || req.user.id,
      createdAt: { $gte: weekStart }
    });
    
    const weekCompleted = weekTasks.filter(task => 
      ['completed', 'posted'].includes(task.status)
    ).length;
    
    const weekCompletionRate = weekTasks.length > 0 
      ? Math.round((weekCompleted / weekTasks.length) * 100) 
      : 0;
    
    res.json({
      success: true,
      data: {
        tasks: taskStats[0] || {
          totalTasks: 0,
          completedTasks: 0,
          inProgressTasks: 0,
          pendingTasks: 0,
          overdueTasks: 0
        },
        todayHours: todayLog ? todayLog.totalHours : 0,
        weekCompletionRate,
        lastActivity: req.user.lastLogin
      }
    });
  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching summary'
    });
  }
});

module.exports = router;