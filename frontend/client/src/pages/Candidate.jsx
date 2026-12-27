import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const STATUS_STYLE = {
  applied: 'bg-slate-100 text-slate-700',
  under_review: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-green-100 text-green-700',
  interview_scheduled: 'bg-purple-100 text-purple-700',
  interview_completed: 'bg-indigo-100 text-indigo-700',
  selected: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
};

export default function Candidate() {
  const [resumes, setResumes] = useState([]);
  const [applications, setApplications] = useState([]);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [uploading, setUploading] = useState(false);
  const [interviews, setInterviews] = useState([]);
  
  async function loadAll() {
  try{
    const [r, a, i] = await Promise.all([
      api.get('/resumes/mine'),
      api.get('/applications/mine'),
      api.get('/interviews/mine'),
    ]);
    setResumes(r.data); setApplications(a.data); setInterviews(i.data);
  } catch (err) {
    setMessage({ type: 'error', text: 'Could not load your data' });
  }
}

  useEffect(() => { loadAll(); }, []);

  async function handleUpload(e) {
    const file = e.target.files[0];
    e.target.value = '';                       // lets you pick the same file again later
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
    data.append('resume', file);               // the field name the server expects
    setUploading(true);
    try {
      await api.post('/resumes', data);
      setMessage({ type: 'success', text: 'Resume uploaded' });
      await loadAll();
    } catch (err) {
      setMessage({type: 'error', text: err.response?.data?.message || 'Upload failed' })
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="space-y-8">
      {message.text && (
        <p className={`rounded p-2 text-sm ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message.text}
        </p>
      )}

      <section>
        <h2 className="mb-2 text-lg font-semibold">My resumes</h2>
        <label className="inline-block cursor-pointer rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white">
          {uploading ? 'Uploading...' : 'Upload PDF resume'}
          <input type="file" accept="application/pdf" className="hidden" onChange={handleUpload} disabled={uploading} />
        </label>
        <p className="mt-1 text-xs text-slate-500">PDF with selectable text, up to 2 MB. Scanned images are not supported yet.</p>
        <ul className="mt-3 space-y-1">
          {resumes.map((r) => (
            <li key={r._id} className="rounded border border-slate-200 bg-white p-2 text-sm">
              {r.fileName} <span className="text-slate-400">· {new Date(r.createdAt).toLocaleDateString()}</span>
            </li>
          ))}
          {resumes.length === 0 && <li className="text-sm text-slate-500">No resumes yet.</li>}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">My interviews</h2>
        <ul className="space-y-2">
          {interviews.map((i) => (
            <li key={i._id} className="flex items-center justify-between rounded border border-slate-200 bg-white p-3">
              <div>
                <p className="font-medium">{i.application?.job?.title ?? 'Job'}</p>
                <p className="text-sm text-slate-500">Status: {i.status.replace(/_/g, ' ')}</p>
              </div>
              {(i.status === 'scheduled' || i.status === 'in_progress') && (
                <Link
                  to={`/interview/${i._id}`}
                  className="rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white"
                >
                  {i.status === 'scheduled' ? 'Start' : 'Continue'}
                </Link>
              )}
              {i.status === 'completed' && (
                <Link
                  to={`/interview/${i._id}/results`}
                  className="rounded bg-indigo-600 px-3 py-2 text-sm font-medium text-white"
                >
                  View results
                </Link>
              )}
            </li>
          ))}
          {interviews.length === 0 && <li className="text-sm text-slate-500">No interviews yet.</li>}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">My applications</h2>
        <ul className="space-y-2">
          {applications.map((a) => (
            <li key={a._id} className="flex items-center justify-between rounded border border-slate-200 bg-white p-3">
              <div>
                <p className="font-medium">{a.job?.title ?? 'Job no longer available'}</p>
                <p className="text-sm text-slate-500">{a.job?.location}</p>
              </div>
              <span className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_STYLE[a.status]}`}>
                {a.status.replace('_', ' ')}
              </span>
            </li>
          ))}
          {applications.length === 0 && <li className="text-sm text-slate-500">You haven't applied to any jobs yet.</li>}
        </ul>
      </section>
    </div>
  );
}
