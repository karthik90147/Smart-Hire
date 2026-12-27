const express = require('express');
const Job = require('../models/Job');
const auth = require('../middleware/auth');
const allowRoles = require('../middleware/role');
const { cleanupJobs } = require('../services/cleanup');

const router = express.Router();

// Public: list open jobs, newest first
function escapeRegex(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

router.get('/', async (req, res) => {
  try {
    const { search, experienceLevel, employmentType, location } = req.query;
    const filter = { status: 'open' };

    
    if (typeof experienceLevel === 'string' && experienceLevel.trim() !== '') {
      filter.experienceLevel = experienceLevel;
    }

   
    if (typeof employmentType === 'string' && employmentType.trim() !== '') {
      filter.employmentType = employmentType;
    }

    
    if (typeof location === 'string' && location.trim() !== '') {
      filter.location = { $regex: escapeRegex(location.slice(0, 50)), $options: 'i' };
    }

    if (typeof search === 'string' && search.trim() !== '') {
      const rx = { $regex: escapeRegex(search.slice(0, 50)), $options: 'i' };
      filter.$or = [{ title: rx }, { skills: rx }];
    }

    const jobs = await Job.find(filter).sort({ createdAt: -1 }).limit(50);
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Something went wrong' });
  }
});
router.get('/mine', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const jobs = await Job.find({ recruiter: req.user.id }).sort({ createdAt: -1 });
    res.json(jobs);
  } catch (err) {
    res.status(500).json({ message: 'Could not load your jobs' });
  }
});
// Public: one job
router.get('/:id', async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: 'Invalid job id' });
  }
});

// Recruiter: create (owner comes from the token)
router.post('/', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const { title, description, skills, location, salary, experienceLevel, employmentType } = req.body;
    const job = new Job({
      title,
      description,
      skills,
      location,
      salary,
      experienceLevel,
      employmentType,
      recruiter: req.user.id,
    });
    await job.save();
    res.status(201).json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Recruiter: update own job only
router.put('/:id', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to update this job' });
    }

    const allowed = ['title', 'description', 'skills', 'location', 'salary', 'experienceLevel', 'employmentType', 'status'];
    for (const field of allowed) {
      if (req.body[field] !== undefined) job[field] = req.body[field];
    }

    await job.save();
    res.json(job);
  } catch (err) {
    res.status(400).json({ message: err.message });
  }
});

// Recruiter: delete own job only
router.delete('/:id', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);
    
    if (!job) return res.status(404).json({ message: 'Job not found' });

    if (job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }
   await cleanupJobs([job._id]);   // deletes related data, then the job itself
    res.json({ message: 'Job deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Invalid job id' });
  }
  
});

module.exports = router;
