  const mongoose = require('mongoose');
  const jobSchema = new mongoose.Schema(
    {
      recruiter: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
      title: { type: String, required: true ,trim: true },
      description: { type: String, required: true }, 
      skills: { type: [String], required: true },
      location: { type: String, required: true },
      salary: { type: Number,min: 0 },
      experience: { type: Number, },
      experienceLevel: { type: String, enum: ['fresher', 'junior', 'mid', 'senior'], required: true },
      status: { type: String, enum: ['open', 'closed'], default: 'open' },
      employmentType: { type: String, enum: ['full-time', 'part-time','internship', 'contract'], required: true },
    },
    { timestamps: true }
  );
  module.exports = mongoose.model('Job', jobSchema 
  )