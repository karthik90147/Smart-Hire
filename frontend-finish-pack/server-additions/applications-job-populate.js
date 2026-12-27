// CHANGE in server/routes/applications.js, inside  router.get('/job/:jobId', ...)
//
// MAIN AGENDA: the Applicants page shows each candidate's headline, skills and resume file name,
// but the current route only returns name + email and a bare resume id.
//
// REPLACE this line:
//   const applications = await Application.find({ job: req.params.jobId }).populate('candidate', 'name email');
//
// WITH:
const applications = await Application.find({ job: req.params.jobId })
  .populate('candidate', 'name email headline skills experienceYears') // never add password here
  .populate('resume', 'fileName')                                      // extractedText stays hidden (select:false)
  .sort({ createdAt: -1 });
