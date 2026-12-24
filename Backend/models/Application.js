const mongoose = require('mongoose');
const applicationSchema = new mongoose.Schema(
  { 
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job', required: true },
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    status:{ type: String,
      enum: ['applied', 'under_review', 'shortlisted', 'interview_scheduled',
             'interview_completed', 'selected', 'rejected'],
      default: 'applied',
    },
  },
  

  { timestamps: true }
);

applicationSchema.index({ job: 1, candidate: 1 }, { unique: true });
const TRANSITIONS = {
  applied: ['under_review', 'rejected'],
  under_review: ['shortlisted', 'rejected'],
  shortlisted: ['interview_scheduled', 'rejected'],
  interview_scheduled: ['interview_completed', 'rejected'],
  interview_completed: ['selected', 'rejected'],
  selected: [],
  rejected: [],
  
};

applicationSchema.statics.canTransition = (from, to) => TRANSITIONS[from]?.includes(to) ?? false;
module.exports = mongoose.model('Application', applicationSchema);