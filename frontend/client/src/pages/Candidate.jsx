// MAIN AGENDA: the candidate's overview page. From top to bottom:
//   1. a greeting and a "next step" card that tells you the single most useful thing to do now
//   2. four KPI tiles: applications, interviews waiting, your latest resume score, skills to learn
//   3. My interviews      start or continue an AI text interview that a recruiter created for you
//   4. My applications    every job you applied to and its current status
//   5. My resumes         upload a PDF resume (up to 2 MB) and see the ones you already have
//
// Backend calls: GET /api/resumes/mine, GET /api/applications/mine, GET /api/interviews/mine,
//                GET /api/resume-checks/mine, POST /api/resumes (multipart file upload)

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, BookOpen, Briefcase, FileText, Gauge, MessageSquareText, Play, Upload } from 'lucide-react';
import api from '../services/api';
import Notice from '../components/Notice';
import { EmptyState, KpiTile, PageHeader, StatusBadge } from '../components/ui';
import { useAuth } from '../context/AuthContext';
import { buildLearningList, loadLearned } from '../utils/learning';
import { pretty } from '../constants/status';

export default function Candidate() {
  const { user } = useAuth();
  const [checks, setChecks] = useState([]);
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(false);

  async function loadAll() {
    try {
      // Promise.all starts the three requests at the same time, so the page loads faster.
      const [r, a, i] = await Promise.all([
        api.get('/resumes/mine'),
        api.get('/applications/mine'),
        api.get('/interviews/mine'),
      ]);
      setResumes(r.data);
      setApplications(a.data);
      setInterviews(i.data);
      // Saved resume checks only feed two tiles, so a failure here must not break the page.
      api.get('/resume-checks/mine').then((c) => setChecks(c.data)).catch(() => {});
    } catch {
      setMessage({ type: 'error', text: 'Could not load your data' });
    }
  }

  useEffect(() => { loadAll(); }, []);

  async function handleUpload(e) {
    const file = e.target.files[0];
    e.target.value = ''; // lets you pick the same file again later
    if (!file) return;

    // Quick checks for a friendly message. The server checks again, so these are only for convenience.
    if (file.type !== 'application/pdf') {
      setMessage({ type: 'error', text: 'Please choose a PDF file' });
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      setMessage({ type: 'error', text: 'The file must be 2 MB or smaller' });
      return;
    }

    const data = new FormData();
    data.append('resume', file); // the field name the server expects
    setUploading(true);
    try {
      await api.post('/resumes', data);
      setMessage({ type: 'success', text: 'Resume uploaded' });
      await loadAll();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Upload failed' });
    } finally {
      setUploading(false);
    }
  }

  // ----- numbers for the tiles and the next-step card, all from data we already loaded -----
  const waiting = interviews.filter((i) => i.status === 'scheduled' || i.status === 'in_progress');
  const latestScore = checks.find((c) => c.kind === 'resume_score')?.result?.overallScore;   // /mine is newest first
  const learned = loadLearned(user?._id);
  const toLearn = buildLearningList(checks).filter((s) => !learned.includes(s.skill.toLowerCase())).length;

  let next;
  if (waiting.length) {
    const w = waiting[0];
    next = { text: `Your interview for ${w.application?.job?.title ?? 'a job'} is ready.`, to: `/interview/${w._id}`, cta: w.status === 'scheduled' ? 'Start interview' : 'Continue interview' };
  } else if (resumes.length === 0) {
    next = { text: 'Upload your resume so you can check it and apply.', to: '/profile?tab=tools', cta: 'Upload below', anchor: true };
  } else if (applications.length === 0) {
    next = { text: 'You have not applied yet. Browse open roles and apply with one click.', to: '/jobs', cta: 'Browse jobs' };
  } else if (latestScore == null) {
    next = { text: 'Score your resume to see what to improve before the next application.', to: '/profile?tab=tools', cta: 'Score my resume' };
  } else {
    next = { text: 'Check your resume against a job to see which skills to learn next.', to: '/profile?tab=tools', cta: 'Check my fit' };
  }

  return (
    <div>
      <PageHeader title={`Hello, ${String(user?.name ?? '').split(' ')[0] || 'there'}`} subtitle="Your interviews, applications and resumes in one place." />

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-brand-900 p-6 text-white">
        <div>
          <p className="text-sm text-brand-100">Your next step</p>
          <p className="mt-1 max-w-xl text-lg font-medium">{next.text}</p>
        </div>
        {!next.anchor && (
          <Link to={next.to} className="btn bg-white text-brand-900 hover:bg-brand-50">
            {next.cta} <ArrowRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        )}
      </div>

      <div className="mb-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        <KpiTile icon={Briefcase} label="Applications" value={applications.length} tone="blue" />
        <KpiTile icon={MessageSquareText} label="Interviews waiting" value={waiting.length} tone="lavender" />
        <KpiTile icon={Gauge} label="Latest resume score" value={latestScore ?? '-'} pill={latestScore == null ? 'Not scored yet' : undefined} tone="green" />
        <KpiTile icon={BookOpen} label="Skills to learn" value={toLearn} tone="orange" />
      </div>

      <div className="mb-6"><Notice type={message.type}>{message.text}</Notice></div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-6">
          {/* ---------- interviews ---------- */}
          <section>
            <h2 className="mb-3 text-lg font-semibold">My interviews</h2>
            <ul className="space-y-3">
              {interviews.map((i) => (
                <li key={i._id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded-2xl bg-ai-50 text-ai-600">
                      <MessageSquareText className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <p className="font-semibold">{i.application?.job?.title ?? 'Job'}</p>
                      <p className="text-sm capitalize text-muted">Status: {pretty(i.status)}</p>
                    </div>
                  </div>
                  {(i.status === 'scheduled' || i.status === 'in_progress') && (
                    <Link to={`/interview/${i._id}`} className="btn btn-ai btn-sm">
                      <Play className="h-3.5 w-3.5" aria-hidden="true" />
                      {i.status === 'scheduled' ? 'Start' : 'Continue'}
                    </Link>
                  )}
                  {i.status === 'completed' && (
                    <Link to={`/interview/${i._id}/results`} className="btn btn-secondary btn-sm">View summary</Link>
                  )}
                </li>
              ))}
              {interviews.length === 0 && (
                <li>
                  <EmptyState icon={MessageSquareText} title="No interviews yet">
                    When a recruiter shortlists you, your interview appears here.
                  </EmptyState>
                </li>
              )}
            </ul>
          </section>

          {/* ---------- applications ---------- */}
          <section>
            <h2 className="mb-3 text-lg font-semibold">My applications</h2>
            <ul className="space-y-3">
              {applications.map((a) => (
                <li key={a._id} className="card flex flex-wrap items-center justify-between gap-3 p-4">
                  <div>
                    <p className="font-semibold">{a.job?.title ?? 'Job no longer available'}</p>
                    <p className="text-sm text-muted">
                      {a.job?.location}
                      {a.createdAt && ` · applied ${new Date(a.createdAt).toLocaleDateString()}`}
                    </p>
                  </div>
                  <StatusBadge status={a.status} />
                </li>
              ))}
              {applications.length === 0 && (
                <li>
                  <EmptyState
                    icon={Briefcase} title="You haven't applied to any jobs yet"
                    action={<Link to="/jobs" className="btn btn-primary btn-sm">Browse jobs</Link>}
                  >
                    Find a role you like and apply with one of your resumes.
                  </EmptyState>
                </li>
              )}
            </ul>
          </section>
        </div>

        {/* ---------- resumes ---------- */}
        <aside className="card p-5 lg:sticky lg:top-24">
          <h2 className="text-lg font-semibold">My resumes</h2>

          <label className={`mt-4 flex cursor-pointer flex-col items-center gap-1 rounded-2xl border-2 border-dashed border-slate-300 px-4 py-6 text-center transition-colors hover:border-brand-500 hover:bg-brand-50 ${uploading ? 'pointer-events-none opacity-60' : ''}`}>
            <Upload className="h-5 w-5 text-brand-600" aria-hidden="true" />
            <span className="text-sm font-semibold">{uploading ? 'Uploading...' : 'Upload PDF resume'}</span>
            <span className="text-xs text-muted">PDF with selectable text, up to 2 MB. Scanned images are not supported yet.</span>
            <input type="file" accept="application/pdf" className="sr-only" onChange={handleUpload} disabled={uploading} />
          </label>

          <ul className="mt-4 space-y-2">
            {resumes.map((r) => (
              <li key={r._id} className="flex items-center gap-2.5 rounded-2xl bg-slate-50 px-3 py-2.5 text-sm">
                <FileText className="h-4 w-4 shrink-0 text-muted" aria-hidden="true" />
                <span className="min-w-0 flex-1 truncate font-medium">{r.fileName}</span>
                <span className="shrink-0 text-xs text-muted">{new Date(r.createdAt).toLocaleDateString()}</span>
              </li>
            ))}
            {resumes.length === 0 && <li className="text-sm text-muted">No resumes yet.</li>}
          </ul>
        </aside>
      </div>
    </div>
  );
}
