
const Application = require('../models/Application');

async function loadOwnedApplication(applicationId, userId) {
  const application = await Application.findById(applicationId)
    .populate('job')
    .populate('candidate', 'name')
    .populate({ path: 'resume', select: '+extractedText' });

  if (!application) return { status: 404, message: 'Application not found' };
  if (application.job.recruiter.toString() !== userId) {
    return { status: 403, message: 'Not your job' };
  }
  return { application };
}
module.exports = { loadOwnedApplication };
