const mongoose = require('mongoose');

const dailyLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: [true, 'User ID is required']
  },
  date: {
    type: Date,
    required: [true, 'Date is required'],
    index: true
  },
  activities: [{
    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Task'
    },
    description: {
      type: String,
      required: [true, 'Activity description is required'],
      maxlength: [500, 'Description cannot exceed 500 characters']
    },
    timeSpent: {
      type: Number,
      min: [0, 'Time spent cannot be negative'],
      max: [24, 'Time spent cannot exceed 24 hours']
    },
    category: {
      type: String,
      enum: ['development', 'review', 'meeting', 'research', 'other'],
      default: 'other'
    }
  }],
  progressNotes: {
    type: String,
    maxlength: [1000, 'Progress notes cannot exceed 1000 characters']
  },
  mood: {
    type: String,
    enum: ['excellent', 'good', 'average', 'poor'],
    default: 'good'
  },
  challenges: [{
    type: String,
    maxlength: [300, 'Challenge description cannot exceed 300 characters']
  }],
  achievements: [{
    type: String,
    maxlength: [300, 'Achievement description cannot exceed 300 characters']
  }],
  totalHours: {
    type: Number,
    min: 0,
    max: 24,
    default: 0
  }
}, {
  timestamps: true
});

// Compound index for unique daily logs
dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

// Pre-save middleware to calculate total hours
dailyLogSchema.pre('save', function(next) {
  this.totalHours = this.activities.reduce((total, activity) => {
    return total + (activity.timeSpent || 0);
  }, 0);
  next();
});

module.exports = mongoose.model('DailyLog', dailyLogSchema);