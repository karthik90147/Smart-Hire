// seed.js - fills the database with demo recruiters, candidates, jobs, applications and interviews
// so every screen has something to show.
//
//   npm run seed          add the demo data (safe to run again: it replaces the previous demo data)
//   npm run seed:remove   remove the demo data and nothing else
//
// Safety rules:
//   - it refuses to run when NODE_ENV=production
//   - it only touches accounts whose email ends in @smarthire.demo, and what belongs to them
//   - every demo account uses one documented demo password (see the table printed at the end)
//   - the saved "resume tools" results go through the same validators the real AI results use

require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });
const mongoose = require('mongoose');

const User = require('../models/User');
const Job = require('../models/Job');
const Resume = require('../models/Resume');
const Application = require('../models/Application');
const ResumeAnalysis = require('../models/ResumeAnalysis');
const Interview = require('../models/Interview');
const InterviewQuestion = require('../models/InterviewQuestion');
const InterviewResponse = require('../models/InterviewResponse');
const ResumeCheck = require('../models/ResumeCheck');
const { cleanupJobs } = require('../services/cleanup');
const { validateJobFit, validateScore } = require('../services/ai/resumeCheck');
const { computeOverallScore } = require('../services/ai/interviewReport');
const data = require('./demoData');

const DEMO_MODEL = 'demo-data';
const emailPattern = new RegExp(`${data.DEMO_DOMAIN.replace('.', '\\.')}$`, 'i');

async function removeDemoData() {
  const users = await User.find({ email: emailPattern }).select('_id');
  const userIds = users.map((u) => u._id);
  if (userIds.length === 0) return 0;

  // Jobs of demo recruiters: this also removes their applications, analyses, interviews and checks.
  const jobIds = await Job.distinct('_id', { recruiter: { $in: userIds } });
  await cleanupJobs(jobIds);

  // Anything a demo candidate did on someone else's job (not expected, but be thorough).
  const strayApplications = await Application.distinct('_id', { candidate: { $in: userIds } });
  if (strayApplications.length > 0) {
    const interviewIds = await Interview.distinct('_id', { application: { $in: strayApplications } });
    await InterviewResponse.deleteMany({ interview: { $in: interviewIds } });
    await InterviewQuestion.deleteMany({ interview: { $in: interviewIds } });
    await Interview.deleteMany({ _id: { $in: interviewIds } });
    await ResumeAnalysis.deleteMany({ application: { $in: strayApplications } });
    await Application.deleteMany({ _id: { $in: strayApplications } });
  }

  await ResumeCheck.deleteMany({ candidate: { $in: userIds } });
  await Resume.deleteMany({ candidate: { $in: userIds } });
  await User.deleteMany({ _id: { $in: userIds } });
  return userIds.length;
}

// Mongoose keeps createdAt/updatedAt if we pass them in when creating a document.
const at = (value) => new Date(value);

async function createDemoData() {
  const users = {};

  for (const r of data.recruiters) {
    users[r.key] = await User.create({
      name: r.name, email: r.email, password: data.DEMO_PASSWORD, role: 'recruiter',
      headline: r.headline, phone: r.phone,
    });
  }
  for (const c of data.candidates) {
    users[c.key] = await User.create({
      name: c.name, email: c.email, password: data.DEMO_PASSWORD, role: 'candidate',
      headline: c.headline, skills: c.skills, experienceYears: c.experienceYears, phone: c.phone,
    });
  }

  const jobs = {};
  for (const j of data.jobs) {
    const { key, recruiter, createdAt, ...fields } = j;
    jobs[key] = await Job.create({
      ...fields,
      recruiter: users[recruiter]._id,
      createdAt: at(createdAt),
      updatedAt: at(createdAt),
    });
  }

  const resumes = {};
  for (const [key, r] of Object.entries(data.resumes)) {
    resumes[key] = await Resume.create({
      candidate: users[key]._id,
      fileName: r.fileName,
      storedName: `demo-${key}.pdf`,   // no real file exists; the AI only reads extractedText
      fileSize: Buffer.byteLength(r.text, 'utf8'),
      extractedText: r.text,
      createdAt: at('2026-08-01'),
      updatedAt: at('2026-08-01'),
    });
  }

  const applications = {};
  for (const a of data.applications) {
    const app = await Application.create({
      job: jobs[a.job]._id,
      candidate: users[a.candidate]._id,
      resume: resumes[a.candidate]._id,
      status: a.status,
      createdAt: at(a.at),
      updatedAt: at(a.at),
    });
    applications[`${a.job}:${a.candidate}`] = app;
  }

  for (const [id, analysis] of Object.entries(data.analyses)) {
    await ResumeAnalysis.create({
      application: applications[id]._id,
      status: 'completed',
      aiModel: DEMO_MODEL,
      skills: [...analysis.matchingSkills, ...analysis.missingSkills],
      ...analysis,
    });
  }

  // Finished interview with a computed report.
  const done = data.interviews.completed;
  const doneApp = applications[`${done.job}:${done.candidate}`];
  const doneInterview = await Interview.create({
    application: doneApp._id,
    status: 'completed',
    startedAt: at(done.startedAt),
    completedAt: at(done.completedAt),
  });
  const responses = [];
  for (const [index, q] of done.questions.entries()) {
    const question = await InterviewQuestion.create({
      interview: doneInterview._id, order: index + 1, type: q.type, text: q.text,
    });
    const [relevance, correctness, explanation, problemSolving, clarity] = q.scores;
    responses.push(await InterviewResponse.create({
      interview: doneInterview._id,
      question: question._id,
      answer: q.answer,
      evaluationStatus: 'completed',
      evaluation: { relevance, correctness, explanation, problemSolving, clarity, feedback: q.feedback, suggestions: q.suggestions },
    }));
  }
  doneInterview.report = {
    overallScore: computeOverallScore(responses),   // same function the real report uses
    summary: done.summary,
    strengths: done.strengths,
    improvements: done.improvements,
  };
  await doneInterview.save();

  // Interview waiting to be taken: questions only, no answers.
  const waiting = data.interviews.scheduled;
  const waitingApp = applications[`${waiting.job}:${waiting.candidate}`];
  const waitingInterview = await Interview.create({ application: waitingApp._id, status: 'scheduled' });
  for (const [index, q] of waiting.questions.entries()) {
    await InterviewQuestion.create({ interview: waitingInterview._id, order: index + 1, type: q.type, text: q.text });
  }

  // Saved resume-tool results for the candidate side.
  for (const c of Object.values(data.checks)) {
    const result = c.kind === 'job_fit' ? validateJobFit(c.raw) : validateScore(c.raw);
    await ResumeCheck.create({
      candidate: users[c.candidate]._id,
      resume: resumes[c.candidate]._id,
      job: c.job ? jobs[c.job]._id : undefined,
      kind: c.kind,
      result,
      aiModel: DEMO_MODEL,
    });
  }

  return {
    counts: {
      users: Object.keys(users).length,
      jobs: Object.keys(jobs).length,
      resumes: Object.keys(resumes).length,
      applications: Object.keys(applications).length,
      checks: Object.keys(data.checks).length,
    },
  };
}

function printLogins() {
  const rows = [
    ...data.recruiters.map((r) => ['recruiter', r.name, r.email]),
    ...data.candidates.map((c) => ['candidate', c.name, c.email]),
  ];
  console.log('\nDemo logins (password for all: ' + data.DEMO_PASSWORD + ')');
  for (const [role, name, email] of rows) console.log(`  ${role.padEnd(10)} ${name.padEnd(14)} ${email}`);
  console.log('\nTry first:');
  console.log('  Recruiter priya.recruiter  -> Dashboard, Applicants, a completed interview (Aarav, MERN job)');
  console.log('  Candidate aarav.candidate  -> My applications, Profile > Resume tools and Learning plan');
  console.log('  Candidate sanjay.candidate -> a weak resume, to see low scores and a long learning plan');
}

async function main() {
  if (process.env.NODE_ENV === 'production') {
    console.error('Refusing to run: NODE_ENV is "production". The demo seed is for development only.');
    process.exit(1);
  }
  if (!process.env.MONGO_URI) {
    console.error('MONGO_URI is not set. Add it to Backend/.env first.');
    process.exit(1);
  }

  const removeOnly = process.argv.includes('--remove');
  await mongoose.connect(process.env.MONGO_URI);

  const removed = await removeDemoData();
  if (removed > 0) console.log(`Removed the previous demo data (${removed} demo accounts and everything they own).`);

  if (removeOnly) {
    console.log('Demo data removed.');
  } else {
    const { counts } = await createDemoData();
    console.log(
      `Created ${counts.users} users, ${counts.jobs} jobs, ${counts.resumes} resumes, ` +
      `${counts.applications} applications, 2 interviews and ${counts.checks} saved resume checks.`
    );
    printLogins();
  }

  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error('Seed failed:', err.message);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
