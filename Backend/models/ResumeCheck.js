// MAIN AGENDA: save the result of a candidate's own resume check, so the same check is not paid
// for twice (AI calls are limited) and so the Profile page can show "skills to learn" later.
//
// Two kinds of check:
//   job_fit        how one of MY resumes fits ONE job: score, missing skills, learning plan
//   resume_score   how strong is one of MY resumes in general (no job needed)
//
// `result` holds the validated AI answer. It is validated in services/ai/resumeCheck.js before it
// is saved, so the shape is known. Unlike ResumeAnalysis (the recruiter's view of an application),
// this belongs to the candidate and is never shown to recruiters.

const mongoose = require('mongoose');

const resumeCheckSchema = new mongoose.Schema(
  {
    candidate: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    resume: { type: mongoose.Schema.Types.ObjectId, ref: 'Resume', required: true },
    job: { type: mongoose.Schema.Types.ObjectId, ref: 'Job' }, // only for job_fit
    kind: { type: String, enum: ['job_fit', 'resume_score'], required: true },
    result: { type: mongoose.Schema.Types.Mixed, required: true },
    aiModel: { type: String },
  },
  { timestamps: true }
);

// One saved check per candidate + resume + job + kind. Running it again replaces the old result.
resumeCheckSchema.index({ candidate: 1, resume: 1, job: 1, kind: 1 }, { unique: true });

module.exports = mongoose.model('ResumeCheck', resumeCheckSchema);
