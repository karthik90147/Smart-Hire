const Application = require('../models/Application');
const Interview = require('../models/Interview');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewResponse = require('../models/InterviewResponse');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Job = require('../models/Job');

async function cleanupJobs(jobIds) {
  const ids = Array.isArray(jobIds) ? jobIds : [jobIds];
  if (ids.length === 0) return;

  const applicationIds = await Application.distinct('_id', { job: { $in: ids } });
  const interviewIds = applicationIds.length
    ? await Interview.distinct('_id', { application: { $in: applicationIds } })
    : [];

  if (interviewIds.length > 0) {
    await InterviewResponse.deleteMany({ interview: { $in: interviewIds } });
    await InterviewQuestion.deleteMany({ interview: { $in: interviewIds } });
    await Interview.deleteMany({ _id: { $in: interviewIds } });
  }

  if (applicationIds.length > 0) {
    await ResumeAnalysis.deleteMany({ application: { $in: applicationIds } });
    await Application.deleteMany({ _id: { $in: applicationIds } });
  }

  await Job.deleteMany({ _id: { $in: ids } });
}

module.exports = { cleanupJobs };