const express = require('express');
const Application = require('../models/Application');
const Interview = require('../models/Interview');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewResponse = require('../models/InterviewResponse');
const auth = require('../middleware/auth');
const allowRoles = require('../middleware/role');
const Job = require('../models/Job');
const { loadOwnedApplication } = require('../services/applications');
const { generateQuestions } = require('../services/ai/interviewQuestions');
const { evaluateAnswer } = require('../services/ai/answerEvaluation');
const { generateReport } = require('../services/ai/interviewReport');
const aiLimit = require('../middleware/aiLimit');
const router = express.Router();
async function loadCandidateInterview(interviewId, userId) {
const interview = await Interview.findById(interviewId).populate('application');  if (!interview?.application || interview.application.candidate.toString() !== userId) {
    return { status: 404, message: 'Interview not found' };
  }
  return { interview };
}
async function loadRecruiterInterview(interviewId, userId) {
  const interview = await Interview.findById(interviewId);
  if (!interview) return { status: 404, message: 'Interview not found' };
  const owned = await loadOwnedApplication(interview.application, userId);
  if (owned.status) return owned;
  return { interview, application: owned.application };
}
router.post('/generate', auth, aiLimit, allowRoles('recruiter'), async (req, res) => {
  try {
    const { applicationId } = req.body;

    const found = await loadOwnedApplication(applicationId, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { application } = found;

    if (await Interview.exists({ application: application._id })) {
      return res.status(409).json({ message: 'An interview already exists for this application' });
    }
    if (application.status !== 'shortlisted') {
      return res.status(400).json({ message: `Only shortlisted applicants can be interviewed (current status: ${application.status})` });
    }
    if (!application.resume?.extractedText) {
      return res.status(400).json({ message: 'This resume has no readable text. Ask the candidate to upload it again.' });
    }

    let generated;
    try {
      generated = await generateQuestions({
        job: application.job,
        resumeText: application.resume.extractedText,
        candidateName: application.candidate.name,
      });
    } catch (aiErr) {
      console.error('Interview question generation failed:', aiErr.message);
      return res.status(502).json({ message: 'Could not generate questions. Please try again.' });
    }

    const applicationToSchedule = await Application.findById(application._id);
    if (!applicationToSchedule || !Application.canTransition(applicationToSchedule.status, 'interview_scheduled')) {
      return res.status(400).json({ message: 'Cannot schedule interview for this application' });
    }

    const interview = await Interview.create({ application: application._id });
    try {
      const questions = generated.questions.map((q) => ({ ...q, interview: interview._id }));
      await InterviewQuestion.insertMany(questions);
      applicationToSchedule.status = 'interview_scheduled';
      await applicationToSchedule.save();
    } catch (saveErr) {
      await InterviewQuestion.deleteMany({ interview: interview._id });
      await interview.deleteOne();
      return res.status(500).json({ message: 'Could not create the interview' });
    }

    const questions = await InterviewQuestion.find({ interview: interview._id })
      .sort({ order: 1 })
      .select('+expectedPoints');
    return res.status(201).json({ interview, questions });
  } catch (err) {
    res.status(400).json({ message: 'Invalid application id' });
  }
});
router.get('/mine', auth, allowRoles('candidate'), async (req, res) => {
  try {
    const apps = await Application.find({ candidate: req.user.id }).select('_id');
    const interviews = await Interview.find({ application: { $in: apps.map(a => a._id) } })
      .populate({ path: 'application', select: 'job', populate: { path: 'job', select: 'title location' } })
      .sort({ createdAt: -1 });
    res.json(interviews);
  } catch (err) {
    res.status(500).json({ message: 'Could not load your interviews' });
  }
});

// Recruiter: which applicants of MY job already have an interview (used by the Applicants page).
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
router.post('/:id/start', auth, allowRoles('candidate'), async (req, res) => {
  try {
    const found = await loadCandidateInterview(req.params.id, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { interview } = found;

    if (interview.status === 'completed') {
  const total = await InterviewQuestion.countDocuments({ interview: interview._id });
  return res.json({ done: true, answered: total, total });
}
    if (interview.status === 'scheduled') {
      interview.status = 'in_progress';
      interview.startedAt = new Date();
      await interview.save();
    }

    res.json({ status: interview.status, startedAt: interview.startedAt });
  } catch (err) {
    res.status(400).json({ message: 'Invalid interview id' });
  }
});
router.get('/:id/next', auth, allowRoles('candidate'), async (req, res) => {
  try {
    const found = await loadCandidateInterview(req.params.id, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { interview } = found;

    
    if (interview.status !== 'in_progress') {
      return res.status(400).json({ message: 'Start the interview first' });
    }

    const answeredIds = await InterviewResponse.find({ interview: interview._id }).distinct('question');
    const total = await InterviewQuestion.countDocuments({ interview: interview._id });

    
      
    const question = await InterviewQuestion.findOne({ interview: interview._id, _id: { $nin: answeredIds } }).sort({ order: 1 }); 

    if (!question) {
      return res.json({ done: true, answered: answeredIds.length, total });
    }
    return res.json({ done: false, answered: answeredIds.length, total, question });
  } catch (err) {
    res.status(400).json({ message: 'Invalid interview id' });
  }
});
router.post('/:id/answer', auth, aiLimit, allowRoles('candidate'), async (req, res) => {
  try {
    const found = await loadCandidateInterview(req.params.id, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { interview } = found;
    const { questionId, answer } = req.body;

    if (interview.status !== 'in_progress') {
      return res.status(400).json({ message: 'Start the interview first' });
    }

    if (typeof answer !== 'string' || !answer.trim()) {
      return res.status(400).json({ message: 'Please write an answer' });
    }
    const trimmedAnswer = answer.trim();
    if (trimmedAnswer.length > 5000) {
      return res.status(400).json({ message: 'Answer is too long' });
    }

    const answeredIds = await InterviewResponse.find({ interview: interview._id }).distinct('question');
    const current = await InterviewQuestion.findOne({ interview: interview._id, _id: { $nin: answeredIds } })
      .sort({ order: 1 })
      .select('+expectedPoints');
    if (!current) {
      return res.status(400).json({ message: 'All questions are answered' });
    }
    if (current._id.toString() !== questionId) {
      return res.status(400).json({ message: 'Answer the current question first' });
    }

    const response = await InterviewResponse.create({
      interview: interview._id,
      question: current._id,
      answer: trimmedAnswer,
    });

    // Was that the last question?
    const total = await InterviewQuestion.countDocuments({ interview: interview._id });
    const finished = answeredIds.length + 1 === total;

    if (finished) {
      interview.status = 'completed';
      interview.completedAt = new Date();
      await interview.save();
      if (Application.canTransition(interview.application.status, 'interview_completed')) {
        interview.application.status = 'interview_completed';
        await interview.application.save();
      }
    }

    // Score the answer. If the AI fails, the answer is still safely saved.
    try {
      const job = await Job.findById(interview.application.job);
      if (!job) throw new Error('Job not found');
      response.evaluation = await evaluateAnswer({ job, question: current, answer: trimmedAnswer });
      response.evaluationStatus = 'completed';
      await response.save();
    } catch (aiErr) {
      console.error('Answer evaluation failed:', aiErr.message);
      response.evaluationStatus = 'failed';
      await response.save();
    }

    res.status(201).json({ saved: true, finished });
  } catch (err) {
    if (err.code === 11000) return res.status(409).json({ message: 'This question is already answered' });
    res.status(400).json({ message: 'Invalid request' });
  }
});
router.post('/:id/report', auth, aiLimit, allowRoles('recruiter'), async (req, res) => {
  try {
    const found = await loadRecruiterInterview(req.params.id, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { interview, application } = found;

    if (interview.status !== 'completed') {
      return res.status(400).json({ message: 'The interview is not completed yet' });
    }
    if (interview.report?.summary && req.query.refresh !== 'true') {
      return res.json({ report: interview.report });
    }

    const responses = await InterviewResponse.find({ interview: interview._id }).populate('question', 'order type text');

    // Retry any answers that were not scored (AI failed earlier)
    for (const r of responses.filter((x) => x.evaluationStatus !== 'completed')) {
      try {
        const question = await InterviewQuestion.findById(r.question._id).select('+expectedPoints');
        r.evaluation = await evaluateAnswer({ job: application.job, question, answer: r.answer });
        r.evaluationStatus = 'completed';
        await r.save();
      } catch (e) {
        // leave it as it is; checked just below
      }
    }
    if (responses.some((r) => r.evaluationStatus !== 'completed')) {
      return res.status(502).json({ message: 'Some answers could not be scored yet. Please try again.' });
    }

    let report;
    try {
      report = await generateReport({ job: application.job, responses });
    } catch (aiErr) {
      console.error('Report generation failed:', aiErr.message);
      return res.status(502).json({ message: 'Could not generate the report. Please try again.' });
    }

    interview.report = report;
    await interview.save();
    res.json({report})
  } catch (err) {
    res.status(400).json({ message: 'Invalid interview id' });
  }
});

router.get('/:id/results', auth, allowRoles('recruiter'), async (req, res) => {
  try {
    const found = await loadRecruiterInterview(req.params.id, req.user.id);
    if (found.status) return res.status(found.status).json({ message: found.message });
    const { interview } = found;

    const responses = await InterviewResponse.find({ interview: interview._id }).populate('question', 'order type text');

    const report = interview.report ?? null;
    const answers = responses.sort((a, b) => a.question.order - b.question.order).map((r) => ({
      order: r.question.order,
      type: r.question.type,
      question: r.question.text,
      answer: r.answer,
      evaluationStatus: r.evaluationStatus,
      evaluation: r.evaluation,
    }));

    res.json({ status: interview.status, report, answers });
  } catch (err) {
    res.status(400).json({ message: 'Invalid interview id' });
  }
});
module.exports = router;
