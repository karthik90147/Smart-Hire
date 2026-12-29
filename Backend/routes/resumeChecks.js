// MAIN AGENDA: the candidate's own resume tools. A candidate can
//   POST   /api/resume-checks/job-fit   check one of MY resumes against ONE job (score, missing skills, learning plan)
//   POST   /api/resume-checks/score     score one of MY resumes in general (no job needed)
//   GET    /api/resume-checks/mine      list my saved checks (the Profile page builds "skills to learn" from these)
//   DELETE /api/resume-checks/:id       delete one of my saved checks
//
// Rules enforced here (the browser is never trusted):
//   - only logged-in candidates (recruiters get 403)
//   - the resume must belong to the caller; someone else's resume looks like "not found" (404)
//   - AI calls are limited per user (aiLimit) and results are saved, so repeating a check is free;
//     add ?refresh=true to run the AI again
//   - ids must be real 24-character ids, so strange input cannot reach the database

const express = require('express');
const Resume = require('../models/Resume');
const Job = require('../models/Job');
const User = require('../models/User');
const ResumeCheck = require('../models/ResumeCheck');
const auth = require('../middleware/auth');
const allowRoles = require('../middleware/role');
const aiLimit = require('../middleware/aiLimit');
const { checkJobFit, scoreResume } = require('../services/ai/resumeCheck');

const router = express.Router();
router.use(auth, allowRoles('candidate'));

const isId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value);

// Load one of the caller's own resumes, including its text.
async function loadOwnResume(resumeId, userId) {
  if (!isId(resumeId)) return { status: 400, message: 'Choose one of your resumes' };

  const resume = await Resume.findById(resumeId).select('+extractedText');
  if (!resume || resume.candidate.toString() !== userId) {
    return { status: 404, message: 'Resume not found' };
  }
  if (!resume.extractedText) {
    return { status: 400, message: 'This resume has no readable text. Upload it again as a text-based PDF.' };
  }
  return { resume };
}

// The shape sent to the browser. Never includes the resume text.
function present(doc, { job, resume, cached = false }) {
  return {
    _id: doc._id,
    kind: doc.kind,
    job: job ? { _id: job._id, title: job.title } : null,
    resume: resume ? { _id: resume._id, fileName: resume.fileName } : null,
    result: doc.result,
    cached,
    createdAt: doc.createdAt,
    updatedAt: doc.updatedAt,
  };
}

// Save (or replace) a check. If two requests race, the unique index rejects one; then we just read the winner.
async function saveCheck(filter, result) {
  try {
    return await ResumeCheck.findOneAndUpdate(
      filter,
      { $set: { result, aiModel: process.env.GEMINI_MODEL } },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true }
    );
  } catch (err) {
    if (err.code === 11000) return ResumeCheck.findOne(filter);
    throw err;
  }
}

router.post('/job-fit', aiLimit, async (req, res) => {
  try {
    const { jobId, resumeId } = req.body ?? {};
    if (!isId(jobId)) return res.status(400).json({ message: 'Choose a job' });

    const found = await loadOwnResume(resumeId, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { resume } = found;

    const job = await Job.findById(jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    const filter = { candidate: req.user.id, resume: resume._id, job: job._id, kind: 'job_fit' };

    if (req.query.refresh !== 'true') {
      const saved = await ResumeCheck.findOne(filter);
      if (saved) return res.json(present(saved, { job, resume, cached: true }));
    }

    const me = await User.findById(req.user.id).select('name');
    let result;
    try {
      result = await checkJobFit({ job, resumeText: resume.extractedText, candidateName: me?.name });
    } catch (aiErr) {
      console.error('Job fit check failed:', aiErr.message);
      return res.status(502).json({ message: 'The AI check failed. Please try again.' });
    }

    const doc = await saveCheck(filter, result);
    res.json(present(doc, { job, resume }));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

router.post('/score', aiLimit, async (req, res) => {
  try {
    const found = await loadOwnResume((req.body ?? {}).resumeId, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { resume } = found;

    const filter = { candidate: req.user.id, resume: resume._id, kind: 'resume_score' };

    if (req.query.refresh !== 'true') {
      const saved = await ResumeCheck.findOne(filter);
      if (saved) return res.json(present(saved, { resume, cached: true }));
    }

    const me = await User.findById(req.user.id).select('name');
    let result;
    try {
      result = await scoreResume({ resumeText: resume.extractedText, candidateName: me?.name });
    } catch (aiErr) {
      console.error('Resume score failed:', aiErr.message);
      return res.status(502).json({ message: 'The AI check failed. Please try again.' });
    }

    const doc = await saveCheck(filter, result);
    res.json(present(doc, { resume }));
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

router.get('/mine', async (req, res) => {
  try {
    const checks = await ResumeCheck.find({ candidate: req.user.id })
      .sort({ updatedAt: -1 })
      .limit(50)
      .populate('job', 'title')
      .populate('resume', 'fileName');

    res.json(checks.map((c) => present(c, { job: c.job, resume: c.resume })));
  } catch (err) {
    res.status(500).json({ message: 'Could not load your checks' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    if (!isId(req.params.id)) return res.status(400).json({ message: 'Invalid id' });

    // The owner is part of the query, so someone else's check can never be deleted.
    const removed = await ResumeCheck.findOneAndDelete({ _id: req.params.id, candidate: req.user.id });
    if (!removed) return res.status(404).json({ message: 'Check not found' });

    res.json({ message: 'Deleted' });
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
