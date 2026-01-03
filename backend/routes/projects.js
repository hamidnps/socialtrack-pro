const express = require('express');
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect, authorize } = require('../middleware/auth');
const { body, validationResult } = require('express-validator');

const router = express.Router();

// @desc    Get all projects
// @route   GET /api/projects
// @access  Private
router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find()
      .populate('createdBy', 'username email')
      .populate('tasks', 'title status progress')
      .populate('team.user', 'username email profile')
      .sort({ createdAt: -1 });
    
    res.json({
      success: true,
      count: projects.length,
      data: projects
    });
  } catch (error) {
    console.error('Get projects error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching projects'
    });
  }
});

// @desc    Get single project
// @route   GET /api/projects/:id
// @access  Private
router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('createdBy', 'username email')
      .populate('tasks', 'title status progress assignedTo targetDate')
      .populate('team.user', 'username email profile')
      .populate({
        path: 'tasks',
        populate: {
          path: 'assignedTo',
          select: 'username email profile'
        }
      });
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    res.json({
      success: true,
      data: project
    });
  } catch (error) {
    console.error('Get project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching project'
    });
  }
});

// @desc    Create new project
// @route   POST /api/projects
// @access  Private (Admin only)
router.post('/', protect, authorize('admin'), [
  body('name').notEmpty().withMessage('Project name is required'),
  body('startDate').isISO8601().withMessage('Valid start date is required'),
  body('endDate').isISO8601().withMessage('Valid end date is required')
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

    const { name, description, startDate, endDate, team, budget, tags } = req.body;
    
    // Validate dates
    if (new Date(startDate) >= new Date(endDate)) {
      return res.status(400).json({
        success: false,
        message: 'End date must be after start date'
      });
    }
    
    const project = await Project.create({
      name,
      description,
      createdBy: req.user.id,
      startDate: new Date(startDate),
      endDate: new Date(endDate),
      team: team || [],
      budget,
      tags
    });
    
    const populatedProject = await Project.findById(project._id)
      .populate('createdBy', 'username email');
    
    res.status(201).json({
      success: true,
      message: 'Project created successfully',
      data: populatedProject
    });
  } catch (error) {
    console.error('Create project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while creating project'
    });
  }
});

// @desc    Update project
// @route   PUT /api/projects/:id
// @access  Private (Admin only)
router.put('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    const updatedProject = await Project.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    )
    .populate('createdBy', 'username email')
    .populate('team.user', 'username email');
    
    res.json({
      success: true,
      message: 'Project updated successfully',
      data: updatedProject
    });
  } catch (error) {
    console.error('Update project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while updating project'
    });
  }
});

// @desc    Delete project
// @route   DELETE /api/projects/:id
// @access  Private (Admin only)
router.delete('/:id', protect, authorize('admin'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    
    if (!project) {
      return res.status(404).json({
        success: false,
        message: 'Project not found'
      });
    }
    
    await Project.findByIdAndDelete(req.params.id);
    
    res.json({
      success: true,
      message: 'Project deleted successfully'
    });
  } catch (error) {
    console.error('Delete project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while deleting project'
    });
  }
});

// @desc    Add task to project
// @route   PUT /api/projects/:id/tasks/:taskId
// @access  Private (Admin only)
router.put('/:id/tasks/:taskId', protect, authorize('admin'), async (req, res) => {
  try {
    const project = await Project.findById(req.params.id);
    const task = await Task.findById(req.params.taskId);
    
    if (!project || !task) {
      return res.status(404).json({
        success: false,
        message: 'Project or task not found'
      });
    }
    
    // Add task to project if not already added
    if (!project.tasks.includes(req.params.taskId)) {
      project.tasks.push(req.params.taskId);
      await project.save();
      
      // Update task's project reference
      task.project = req.params.id;
      await task.save();
    }
    
    res.json({
      success: true,
      message: 'Task added to project successfully'
    });
  } catch (error) {
    console.error('Add task to project error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while adding task to project'
    });
  }
});

module.exports = router;