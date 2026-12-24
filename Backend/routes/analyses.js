const express = require('express');
const Application = require('../models/Application');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const auth = require('../middleware/auth');
const allowRoles = require('../middleware/role');
const { analyzeResume } = require('../services/ai/resumeAnalysis');
const { loadOwnedApplication } = require('../services/applications');
const aiLimit = require('../middleware/aiLimit');
const router = express.Router();

router.post('/application/:applicationId', auth, aiLimit, allowRoles('recruiter'), async (req, res) => {  try {
    const found = await loadOwnedApplication(req.params.applicationId, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { application } = found;

    if (!application.resume?.extractedText) {
      return res.status(400).json({ message: 'This resume has no readable text. Ask the candidate to upload it again.' });
    }

    let analysis = await ResumeAnalysis.findOne({ application: application._id });

    if (analysis && analysis.status === 'completed' && req.query.refresh !== 'true') {
      return res.json(analysis);
    }

    if (!analysis) analysis = new ResumeAnalysis({ application: application._id });
    analysis.status = 'pending';
    analysis.error = undefined;
    await analysis.save();

    try {
      const result = await analyzeResume({
        job: application.job,
        resumeText: application.resume.extractedText,
        candidateName: application.candidate.name,
      });
      Object.assign(analysis, result);
      analysis.status = 'completed';
      await analysis.save();
      return res.json(analysis);
    } catch (aiErr) {
      analysis.status = 'failed';
      analysis.error = aiErr.message.slice(0, 200);
      await analysis.save();
      return res.status(502).json({ message: 'AI analysis failed. Please try again.' });
    }
  } catch (err) {
    res.status(400).json({ message: 'Invalid application id' });
  }
});

router.get('/application/:applicationId', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const found = await loadOwnedApplication(req.params.applicationId, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { application } = found;

    const analysis = await ResumeAnalysis.findOne({ application: application._id });
    if (!analysis) {
      return res.status(404).json({ message: 'No analysis yet' });
    }
    return res.json(analysis);
  } catch (err) {
    res.status(400).json({ message: 'Invalid application id' });
  }
});

module.exports = router;