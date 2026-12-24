const mongoose = require('mongoose');
const interviewQuestionSchema = new mongoose.Schema(
  {
    interview: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true },
    order: {
       type: Number, required: true 
      },
    type: {
      type: String,
      enum: ['technical', 'behavioral', 'problem_solving'],
      required: true,
    },
    text: {
       type: String, required: true 
      },
    expectedPoints: {
       type: [String],select :false
      },
    
  },
  { timestamps: true }
);
interviewQuestionSchema.index({ interview: 1, order: 1 }, { unique: true });
module.exports = mongoose.model('InterviewQuestion', interviewQuestionSchema);