// MAIN AGENDA: the "Apply" card on the job page. It handles every kind of visitor:
//   logged out         -> asks them to log in or sign up
//   recruiter          -> shows nothing (recruiters do not apply)
//   candidate, no CV   -> asks them to upload a resume first
//   candidate with CV  -> pick a resume, press Apply
// The server still enforces the real rules (only candidates, no duplicate applications, open jobs only).
//
// Backend calls: GET /api/resumes/mine, POST /api/applications

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FileText, Upload } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notice from './Notice';

export default function ApplyBox({ jobId }) {
  const { user } = useAuth();
  const [resumes, setResumes] = useState([]);
  const [resumeId, setResumeId] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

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
          <Link to="/login" className="btn btn-primary btn-sm">Log in</Link>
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

  return (
    <div className="card space-y-4 p-5">
      <h2 className="font-bold">Apply for this job</h2>
      <div>
        <label htmlFor="resume" className="label">Resume to send</label>
        <div className="relative">
          <FileText className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
          <select id="resume" className="input pl-10" value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
            {resumes.map((r) => <option key={r._id} value={r._id}>{r.fileName}</option>)}
          </select>
        </div>
      </div>
      <button onClick={handleApply} disabled={busy || !resumeId} className="btn btn-primary w-full py-3">
        {busy ? 'Sending...' : 'Apply'}
      </button>
      <Notice type={msg.type}>{msg.text}</Notice>
      <p className="text-xs text-muted">Your resume text is read by AI to help the recruiter. A person makes the decision.</p>
    </div>
  );
}
