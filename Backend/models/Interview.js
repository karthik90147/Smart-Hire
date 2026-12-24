const mongoose = require('mongoose');

const interviewSchema = new mongoose.Schema({
  application: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Application',
    required: true,
    unique: true,
  },
  status: {
    type: String,
    enum: ['scheduled', 'in_progress', 'completed', 'cancelled'],
    default: 'scheduled',
  },
  startedAt: { type: Date },
  completedAt: { type: Date },
  report: {
    overallScore: { type: Number, min: 0, max: 100 },
    summary: { type: String },
    strengths:  [{ type: String }],
    improvements: [{ type: String }],
  },
}, { timestamps: true });

module.exports = mongoose.model('Interview', interviewSchema);