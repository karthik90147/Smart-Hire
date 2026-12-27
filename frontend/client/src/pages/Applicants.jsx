import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import AnalysisPanel from '../components/AnalysisPanel';
import api from '../services/api';

// TODO 0: open the TRANSITIONS map in models/Application.js and copy it here exactly.
// Shape: { currentStatus: [statuses it may move to] }. This example may not match yours.
const TRANSITIONS = {
  applied: ['under_review', 'rejected'],
  under_review: ['shortlisted', 'rejected'],
  shortlisted: ['interview_scheduled', 'rejected'],
  interview_scheduled: ['interview_completed', 'rejected'],
  interview_completed: ['selected', 'rejected'],
  selected: [],
  rejected: [],
};

const STATUS_STYLE = {
  applied: 'bg-slate-100 text-slate-700',
  under_review: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-green-100 text-green-700',
  interview_scheduled: 'bg-purple-100 text-purple-700',
  interview_completed: 'bg-indigo-100 text-indigo-700',
  selected: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
};

const pretty = (s) => s.replace(/_/g, ' ');

export default function Applicants() {
  const { jobId } = useParams();             // reads :jobId from the URL
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });

  async function load() {
    try {
      const res = await api.get(`/applications/job/${jobId}`);
       setApplications(res.data);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not load applicants' });
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [jobId]);

  async function changeStatus(application, status) {
    setMessage({ type: '', text: '' });
    try {
      await api.patch(`/applications/${application._id}/status`, { status });
      await load();
    } catch (err) {
      setMessage({type : 'error',text : err.response?.data?.message || 'Could not change the status'
    })
    }
  }
  const [generatingId, setGeneratingId] = useState(null);

async function generateInterview(application) {
  setGeneratingId(application._id);
  setMessage({ type: '', text: '' });
  try {
    await api.post('/interviews/generate', { applicationId: application._id });
    setMessage({ type: 'success', text: 'Interview created. The candidate can now see it.' });
    await load();
  } catch (err) {
    setMessage({ type: 'error', text: err.response?.data?.message || 'Could not create the interview' });
  } finally {
    setGeneratingId(null);
  }
}

  if (loading) return <p>Loading...</p>;

  return (
    <div className="space-y-4">
      <Link to="/recruiter" className="text-sm text-indigo-600">← Back to my jobs</Link>
      <h1 className="text-xl font-semibold">Applicants ({applications.length})</h1>

      {message.text && (
        <p className={`rounded p-2 text-sm ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message.text}
        </p>
      )}

      <ul className="space-y-3">
        {applications.map((a) => {
          const next = TRANSITIONS[a.status] || [];
          return (
            <li key={a._id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{a.candidate?.name}</p>
                  <p className="text-sm text-slate-500">{a.candidate?.email}</p>
                  {a.candidate?.headline && <p className="text-sm">{a.candidate.headline}</p>}
                  {a.candidate?.skills?.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {a.candidate.skills.map((skill, index) => (
                        <span key={`${skill}-${index}`} className="rounded bg-slate-100 px-2 py-0.5 text-xs">
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                  <p className="mt-1 text-xs text-slate-400">Resume: {a.resume?.fileName ?? 'removed'}</p>
                </div>
                <span className={`rounded-full px-2 py-1 text-xs font-medium ${STATUS_STYLE[a.status]}`}>
                  {pretty(a.status)}
                </span>
              </div>

              <AnalysisPanel applicationId={a._id} />

              <div className="mt-3 flex flex-wrap gap-2">
                 {next.length > 0 ? next.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => changeStatus(a, s)}
                    className={`rounded border px-3 py-1 text-sm ${s === 'rejected' ? 'border-red-300 text-red-700' : 'border-slate-300 text-slate-700'}`}
                  >
                    Move to {pretty(s)}
                  </button>
                )) : (
                  <span className="text-sm text-slate-400">Final status</span>
                )}
                {(a.status === 'shortlisted' || a.status === 'interview_scheduled') && (
                  <button
                    type="button"
                    onClick={() => generateInterview(a)}
                    disabled={generatingId === a._id}
                    className="rounded border border-purple-300 px-2 py-1 text-sm text-purple-700"
                  >
                    {generatingId === a._id ? 'Generating questions (10-20 s)...' : 'Generate AI interview'}
                  </button>
                )}
              </div>
            </li>
          );
        })}
        {applications.length === 0 && <li className="text-sm text-slate-500">No one has applied yet.</li>}
      </ul>
    </div>
  );
}
