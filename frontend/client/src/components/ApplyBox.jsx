// MAIN AGENDA: the "Apply" card on the job page. It handles every kind of visitor:
//   logged out         -> asks them to log in or sign up
//   recruiter          -> shows nothing (recruiters do not apply)
//   candidate, no CV   -> asks them to upload a resume first
//   candidate with CV  -> pick a resume, press Apply
// The server still enforces the real rules (only candidates, no duplicate applications, open jobs only).
//
// It also has a private "Check my fit" button: the candidate can see how their chosen resume matches
// this job (score, missing skills, resume tips) BEFORE applying. Recruiters never see this.
//
// Backend calls: GET /api/resumes/mine, POST /api/applications, POST /api/resume-checks/job-fit

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Sparkles, Upload } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notice from './Notice';
import FitReport from './FitReport';

export default function ApplyBox({ jobId }) {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);
  const [fit, setFit] = useState(null);
  const [checking, setChecking] = useState(false);
  const [fitError, setFitError] = useState('');

  useEffect(() => {
    if (user?.role !== 'candidate') return;
    api.get('/resumes/mine').then((res) => {
      setResumes(res.data);
      setResumeId(res.data[0]?._id || '');
    }).catch(() => setMsg({ type: 'error', text: 'Could not load your resumes' }));
  }, [user]);

  if (!user) {
    return (
      <div className="card space-y-3 p-5">
        <h2 className="font-bold">Interested in this role?</h2>
        <p className="text-sm text-muted">Log in as a candidate to apply.</p>
        <div className="flex gap-2">
          <Link to="/login/candidate" className="btn btn-primary btn-sm">Log in</Link>
          <Link to="/register" className="btn btn-secondary btn-sm">Sign up</Link>
        </div>
      </div>
    );
  }
  if (user.role !== 'candidate') return null; // recruiters don't apply

  if (resumes.length === 0) {
    return (
      <div className="card space-y-3 p-5">
        <h2 className="font-bold">Apply for this job</h2>
        <Notice>{msg.type === 'error' ? msg.text : ''}</Notice>
        <p className="text-sm text-muted">Upload a resume first, then come back to apply.</p>
        <Link to="/candidate" className="btn btn-primary btn-sm"><Upload className="h-4 w-4" aria-hidden="true" /> Upload a resume</Link>
      </div>
    );
  }

  async function handleApply() {
    setBusy(true);
    setMsg({ type: '', text: '' });
    try {
      await api.post('/applications', { jobId, resumeId });
      setMsg({ type: 'success', text: 'Application sent!' });
    } catch (err) {
      setMsg({ type: 'error', text: err.response?.data?.message || 'Could not apply' });
    } finally {
      setBusy(false);
    }
  }

  async function handleCheckFit(refresh = false) {
    setChecking(true);
    setFitError('');
    try {
      const res = await api.post(`/resume-checks/job-fit${refresh ? '?refresh=true' : ''}`, { jobId, resumeId });
      setFit(res.data.result);
    } catch (err) {
      setFitError(err.response?.data?.message || 'Could not check your fit right now. Try again in a minute.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <div className="card space-y-4 p-5">
      <h2 className="font-bold">Apply for this job</h2>
      <div>
        <label htmlFor="resume" className="label">Resume to send</label>
        <div className="relative">
          <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <select id="resume" className="input pl-10" value={resumeId} onChange={(e) => { setResumeId(e.target.value); setFit(null); setFitError(''); }}>
            {resumes.map((r) => <option key={r._id} value={r._id}>{r.fileName}</option>)}
          </select>
        </div>
      </div>
      <button onClick={handleApply} disabled={busy || !resumeId} className="btn btn-primary w-full py-3">
        {busy ? 'Sending...' : 'Apply'}
      </button>
      <Notice type={msg.type}>{msg.text}</Notice>

      <div className="space-y-3 border-t border-line pt-4">
        <button onClick={() => handleCheckFit(false)} disabled={checking || !resumeId} className="btn btn-ai w-full">
          <Sparkles className="h-4 w-4" aria-hidden="true" /> {checking ? 'Checking...' : fit ? 'Check again' : 'Check my fit first'}
        </button>
        <p className="text-xs text-muted">Private to you. See your match, missing skills and how to learn them.</p>
        <Notice>{fitError}</Notice>
        {fit && (
          <div className="space-y-4 rounded-xl border border-ai-100 bg-ai-50/50 p-4">
            <FitReport result={fit} compact />
            <Link to="/profile?tab=learning" className="link text-sm">Open my learning plan</Link>
            <button onClick={() => handleCheckFit(true)} disabled={checking} className="ml-3 text-xs text-muted underline">Run a fresh check</button>
          </div>
        )}
      </div>
      <p className="text-xs text-muted">Your resume text is read by AI to help the recruiter. A person makes the decision.</p>
    </div>
  );
}
