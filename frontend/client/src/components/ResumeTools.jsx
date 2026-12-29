// MAIN AGENDA: the "Resume tools" tab of a candidate's profile. Two AI checks on one of your resumes:
//   1. Resume score    how strong is this resume in general (five areas, what to change)
//   2. Job fit         how well does it match a job you pick (missing skills + learning plan)
// Results are saved on the server, so reopening a check is instant. "Run a fresh check" asks the AI again.
//
// Backend calls: GET /api/resumes/mine, GET /api/jobs, POST /api/resume-checks/score,
//                POST /api/resume-checks/job-fit (add ?refresh=true to re-run)

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Gauge, Target, Upload } from 'lucide-react';
import api from '../services/api';
import Notice from './Notice';
import FitReport from './FitReport';
import ScoreReport from './ScoreReport';
import { EmptyState, Spinner } from './ui';

export default function ResumeTools({ onChanged }) {
  const [resumes, setResumes] = useState(null);
  const [jobs, setJobs] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [jobId, setJobId] = useState('');
  const [score, setScore] = useState(null);
  const [fit, setFit] = useState(null);
  const [busy, setBusy] = useState('');     // '', 'score' or 'fit'
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api.get('/resumes/mine'), api.get('/jobs')])
      .then(([r, j]) => {
        setResumes(r.data);
        setResumeId(r.data[0]?._id || '');
        setJobs(j.data);
        setJobId(j.data[0]?._id || '');
      })
      .catch(() => { setResumes([]); setError('Could not load your resumes and jobs'); });
  }, []);

  async function run(kind, refresh = false) {
    setBusy(kind);
    setError('');
    try {
      const q = refresh ? '?refresh=true' : '';
      if (kind === 'score') {
        const res = await api.post(`/resume-checks/score${q}`, { resumeId });
        setScore(res.data.result);
      } else {
        const res = await api.post(`/resume-checks/job-fit${q}`, { jobId, resumeId });
        setFit(res.data.result);
      }
      onChanged?.();   // the learning plan tab reads the saved checks, so tell the page to reload them
    } catch (err) {
      setError(err.response?.data?.message || 'The AI check failed. Try again in a minute.');
    } finally {
      setBusy('');
    }
  }

  const pickResume = (e) => { setResumeId(e.target.value); setScore(null); setFit(null); };

  if (resumes === null) return <div className="grid min-h-[20vh] place-items-center"><Spinner className="h-7 w-7" /></div>;
  if (resumes.length === 0) {
    return (
      <EmptyState icon={Upload} title="Upload a resume first" action={<Link to="/candidate" className="btn btn-primary btn-sm">Upload a resume</Link>}>
        The tools need a resume to read. A PDF with selectable text works best.
      </EmptyState>
    );
  }

  return (
    <div className="space-y-6">
      <div className="card p-5">
        <label htmlFor="tool-resume" className="label">Resume to check</label>
        <select id="tool-resume" className="input max-w-md" value={resumeId} onChange={pickResume}>
          {resumes.map((r) => <option key={r._id} value={r._id}>{r.fileName}</option>)}
        </select>
        <p className="mt-2 text-xs text-muted">Your name, email, phone and links are removed before the AI reads it. Results are private to you.</p>
      </div>

      <Notice>{error}</Notice>

      <section className="card space-y-4 p-5" aria-labelledby="score-title">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 id="score-title" className="flex items-center gap-2 text-lg font-bold"><Gauge className="h-5 w-5 text-ai-600" aria-hidden="true" /> Resume score</h2>
            <p className="text-sm text-muted">How strong is this resume on its own?</p>
          </div>
          <div className="flex gap-2">
            <button className="btn btn-ai btn-sm" disabled={busy !== '' || !resumeId} onClick={() => run('score')}>
              {busy === 'score' ? 'Scoring...' : score ? 'Show again' : 'Score my resume'}
            </button>
            {score && <button className="btn btn-secondary btn-sm" disabled={busy !== ''} onClick={() => run('score', true)}>Run a fresh check</button>}
          </div>
        </div>
        {score && <ScoreReport result={score} />}
      </section>

      <section className="card space-y-4 p-5" aria-labelledby="fit-title">
        <div>
          <h2 id="fit-title" className="flex items-center gap-2 text-lg font-bold"><Target className="h-5 w-5 text-ai-600" aria-hidden="true" /> Check fit for a job</h2>
          <p className="text-sm text-muted">See your match, the skills you are missing and a plan to learn them.</p>
        </div>
        {jobs.length === 0 ? (
          <p className="text-sm text-muted">There are no open jobs to check against right now.</p>
        ) : (
          <>
            <div className="flex flex-wrap items-end gap-3">
              <div className="min-w-[14rem] flex-1">
                <label htmlFor="tool-job" className="label">Job</label>
                <select id="tool-job" className="input" value={jobId} onChange={(e) => { setJobId(e.target.value); setFit(null); }}>
                  {jobs.map((j) => <option key={j._id} value={j._id}>{j.title} · {j.location}</option>)}
                </select>
              </div>
              <button className="btn btn-ai" disabled={busy !== '' || !resumeId || !jobId} onClick={() => run('fit')}>
                {busy === 'fit' ? 'Checking...' : fit ? 'Show again' : 'Check my fit'}
              </button>
              {fit && <button className="btn btn-secondary" disabled={busy !== ''} onClick={() => run('fit', true)}>Run a fresh check</button>}
            </div>
            {fit && <FitReport result={fit} />}
          </>
        )}
      </section>
    </div>
  );
}
