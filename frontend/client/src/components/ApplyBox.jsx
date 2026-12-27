import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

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

  if (!user) return <p><Link to="/login" className="text-indigo-600">Log in</Link> as a candidate to apply.</p>;
  if (user.role !== 'candidate') return null;   // recruiters don't apply
  if (resumes.length === 0) {
    return <p className="text-sm">Upload a resume first on <Link to="/candidate" className="text-indigo-600">your page</Link>.</p>;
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
    <div className="space-y-2 rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="font-semibold">Apply for this job</h2>
      <select className="w-full rounded border border-slate-300 p-2" value={resumeId} onChange={(e) => setResumeId(e.target.value)}>
        {resumes.map((r) => <option key={r._id} value={r._id}>{r.fileName}</option>)}
      </select>
      <button onClick={handleApply} disabled={busy || !resumeId} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
        {busy ? 'Sending...' : 'Apply'}
      </button>
      {msg.text && <p className={`text-sm ${msg.type === 'error' ? 'text-red-700' : 'text-green-700'}`}>{msg.text}</p>}
    </div>
  );
}
