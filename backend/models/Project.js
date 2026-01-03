const mongoose = require('mongoose');

const projectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Project name is required'],
    trim: true,
    maxlength: [100, 'Project name cannot exceed 100 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description cannot exceed 1000 characters']
  },
  tasks: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  startDate: {
    type: Date,
    required: [true, 'Start date is required']
  },
  endDate: {
    type: Date,
    required: [true, 'End date is required']
  },
  status: {
    type: String,
    enum: ['active', 'completed', 'archived', 'on_hold'],
    default: 'active'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  tags: [String],
  team: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['lead', 'member', 'viewer'],
      default: 'member'
    }
  }],
  budget: {
    estimated: Number,
    actual: {
      type: Number,
      default: 0
    }
  },
  metrics: {
    totalTasks: {
      type: Number,
      default: 0
    },
    completedTasks: {
      type: Number,
      default: 0
    },
    progress: {
      type: Number,
      min: 0,
      max: 100,
      default: 0
    }
  }
}, {
  timestamps: true
});

// Calculate progress based on completed tasks
projectSchema.methods.updateProgress = function() {
  if (this.tasks.length === 0) {
    this.metrics.progress = 0;
    return;
  }
  
  const Task = mongoose.model('Task');
  return Task.find({ _id: { $in: this.tasks }, status: 'completed' })
    .then(completedTasks => {
      this.metrics.completedTasks = completedTasks.length;
      this.metrics.totalTasks = this.tasks.length;
      this.metrics.progress = Math.round((completedTasks.length / this.tasks.length) * 100);
      return this.save();
    });
};

module.exports = mongoose.model('Project', projectSchema);