const mongoose = require ('mongoose');

const interviewResponseSchema = new mongoose.Schema(
  {
    interview: { type: mongoose.Schema.Types.ObjectId, ref: 'Interview', required: true },
    question: { type: mongoose.Schema.Types.ObjectId, ref: 'InterviewQuestion', required: true,unique: true },
    answer: { type: String, required: true,maxlength: 5000 },
    evaluationStatus: {
      type: String,
      enum: ['pending', 'completed','failed'] ,default: 'pending', 
  },
  evaluation: {
    relevance: { type: Number, min: 0, max: 10 },
    correctness: { type: Number, min: 0, max: 10 },
    explanation: { type: Number, min: 0, max: 10 },
    problemSolving: { type: Number, min: 0, max: 10 },
    clarity: { type: Number, min: 0, max: 10 },
    feedback: { type: String },
    suggestions: [{ type: String }],
  },

},
{timestamps: true}
);

module.exports = mongoose.model('InterviewResponse', interviewResponseSchema);