const express = require('express');
const Job = require('../models/Job');
const Application = require('../models/Application');
const auth = require('../middleware/auth');
const allowRoles = require('../middleware/role');

const router = express.Router();

router.get('/dashboard', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    // 1. Only this recruiter's jobs
    const jobs = await Job.find({ recruiter: req.user.id }).select('title');
    const jobIds = jobs.map((j) => j._id);

    // 2. Applications per status
    const statusRows = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      { $group: { _id: '$status', count: { $sum: 1 } } },
    ]);
    const byStatus = {};
    for (const row of statusRows) byStatus[row._id] = row.count;

    const jobApplications = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      { $group: { _id: '$job', applications: { $sum: 1 } } }
    ]);

    const perJob = jobs.map((job) => {
      const row = jobApplications.find((r) => r._id.toString() === job._id.toString());
      return {
        jobId: job._id,
        title: job.title,
        applications: row ? row.applications : 0
      };
    });

    const applicationMonthRows = await Application.aggregate([
      { $match: { job: { $in: jobIds } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m', date: '$createdAt' } },
          applications: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    const perMonth = applicationMonthRows.map((row) => ({
      month: row._id,
      applications: row.applications,
    }));

    const totals = {
      jobs: jobs.length,
      applications: Object.values(byStatus).reduce((sum, count) => sum + count, 0),
      shortlisted: byStatus.shortlisted || 0,
      rejected: byStatus.rejected || 0,
      interviewsCompleted: byStatus.interview_completed || 0
    };

    res.json({ totals, byStatus, perJob, perMonth });
  } catch (err) {
    console.error(err.message);
    res.status(500).json({ message: 'Something went wrong' });
  }
});

module.exports = router;
