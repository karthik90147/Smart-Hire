const express = require('express');
const Application = require('../models/Application');
const Job = require('../models/Job');
const auth = require('../middleware/auth');
const allowRoles = require('../middleware/role');
const Resume = require('../models/Resume');
const router = express.Router();

router.post('/', auth, allowRoles('candidate'), async (req, res) => {
  try {
   const { jobId, resumeId } = req.body;

const job = await Job.findById(jobId);
if (!job) return res.status(404).json({ message: 'Job not found' });
if (job.status !== 'open') return res.status(400).json({ message: 'This job is closed' });

const resume = await Resume.findOne({ _id: resumeId, candidate: req.user.id });
if (!resume) return res.status(404).json({ message: 'Resume not found' });

    const application = new Application({ job: jobId, candidate: req.user.id, resume: resumeId });
    await application.save();
    res.status(201).json(application);
  } catch (err) {
    if (err.code === 11000) {
      return res.status(409).json({ message: 'You already applied to this job' });
    }
    res.status(400).json({ message: err.message });
  }
});
router.get('/mine', auth, allowRoles('candidate'), async (req, res) => {
  try {
    const applications = await Application.find({ candidate: req.user.id })
      .sort({ createdAt: -1 })
      .populate('job', 'title location status');
    res.json(applications);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});

router.get('/job/:jobId', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.jobId);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not the owner of this job' });
    }

    const applications = await Application.find({ job: job._id })
  .populate('candidate', 'name email headline skills experienceYears')
  .populate('resume', 'fileName')
  .sort({ createdAt: -1 });
    res.json(applications);
  } catch (err) {
    res.status(400).json({ message: 'Invalid job id' });
  }
});
router.patch('/:id/status', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const { status } = req.body;

    const application = await Application.findById(req.params.id).populate('job');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }
    if (application.job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You are not the owner of this job' });
    }
    
    if (!Application.canTransition(application.status, status)) {
      return res.status(400).json({ message: `Cannot change from ${application.status} to ${status}` });
    }

    application.status = status;
    await application.save();
    res.json(application);
  } catch (err) {
    res.status(400).json({ message: 'Invalid application id' });
  }
});

module.exports = router;
