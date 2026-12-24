const mongoose = require('mongoose');

const AnalysisSchema = new mongoose.Schema({
  skills: { type: [String] },
  relevanceScore: { type: Number, min :0, max:100},
  status: { type: String, enum: ['pending', 'completed', 'failed'], default: 'pending' },
  application: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true,unique: true }, 
  error: { type: String},
  aiModel: { type: String },
  summary: { type: String },
  matchingSkills: { type: [String] },
  missingSkills: { type: [String] },
  strengths: { type: [String] },
  improvements: { type: [String] },
  recommendation: {
    type: String,
    enum: ['interview', 'maybe', 'not_recommended'],
  },
  reasons: { type: [String] },
},
{ timestamps: true });
module.exports = mongoose.model('ResumeAnalysis', AnalysisSchema);
