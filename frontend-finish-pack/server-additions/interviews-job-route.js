// ADD THIS to server/routes/interviews.js, near the top, ABOVE the '/:id/...' routes
// (right after your GET '/mine' route).
//
// MAIN AGENDA: let a recruiter see which of THEIR job's applicants already have an interview,
// so the Applicants page can show "view results" instead of "Generate AI interview".
//
// Make sure these are required at the top of interviews.js (add any that are missing):
//   const Job = require('../models/Job');
//   const Application = require('../models/Application');

router.get('/job/:jobId', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    if (!/^[a-f\d]{24}$/i.test(req.params.jobId)) {
      return res.status(400).json({ message: 'Invalid job id' });
    }

    const job = await Job.findById(req.params.jobId).select('recruiter');
    if (!job) return res.status(404).json({ message: 'Job not found' });

    // Ownership: only the recruiter who posted the job may see its interviews.
    if (job.recruiter.toString() !== req.user.id) {
      return res.status(403).json({ message: 'You do not own this job' });
    }

    const applications = await Application.find({ job: job._id }).select('_id');

    const interviews = await Interview.find({
      application: { $in: applications.map((a) => a._id) },
    }).select('application status completedAt');

    res.json(interviews);
  } catch (err) {
    res.status(500).json({ message: 'Could not load interviews' });
  }
});
