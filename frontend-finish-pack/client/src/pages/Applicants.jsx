// MAIN AGENDA: the recruiter's hiring desk for ONE job. For every applicant it shows who they
// are, lets the recruiter (1) run the AI resume analysis, (2) move them through the hiring
// stages, (3) create the AI interview for shortlisted people, and (4) open interview results.
//
// Backend calls used:
//   GET   /api/applications/job/:jobId      the applicants (server checks you own the job)
//   GET   /api/interviews/job/:jobId        interviews of this job's applicants (NEW route)
//   PATCH /api/applications/:id/status      change a status (server checks allowed moves)
//   POST  /api/interviews/generate          create the AI interview for an application

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';
import AnalysisPanel from '../components/AnalysisPanel';
import Notice from '../components/Notice';
import { STATUS_STYLE, TRANSITIONS, pretty } from '../constants/status';

export default function Applicants() {
  const { jobId } = useParams(); // reads :jobId from the address bar
  const [applications, setApplications] = useState([]);
  const [interviews, setInterviews] = useState({}); // { applicationId: interview }
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [generatingId, setGeneratingId] = useState(null);

  async function load() {
    try {
      const res = await api.get(`/applications/job/${jobId}`);
      setApplications(res.data);
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not load applicants' });
      setLoading(false);
      return;
    }

    // Interview info is a bonus. If this call fails the page still works without it.
    try {
      const res = await api.get(`/interviews/job/${jobId}`);
      const map = {};
      for (const iv of res.data) map[String(iv.application?._id ?? iv.application)] = iv;
      setInterviews(map);
    } catch {
      setInterviews({});
    }
    setLoading(false);
  }

  useEffect(() => { load(); }, [jobId]);

  async function changeStatus(application, status) {
    setMessage({ type: '', text: '' });
    try {
      await api.patch(`/applications/${application._id}/status`, { status });
      await load();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not change the status' });
    }
  }

  async function generateInterview(application) {
    setGeneratingId(application._id);
    setMessage({ type: '', text: '' });
    try {
      await api.post('/interviews/generate', { applicationId: application._id });
      setMessage({ type: 'success', text: 'Interview created. The candidate can now see it on their page.' });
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

      <Notice type={message.type}>{message.text}</Notice>

      <ul className="space-y-3">
        {applications.map((a) => {
          const next = TRANSITIONS[a.status] || [];
          const interview = interviews[a._id];
          const skills = a.candidate?.skills || [];

          return (
            <li key={a._id} className="rounded-xl border border-slate-200 bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="font-medium">{a.candidate?.name}</p>
                  <p className="text-sm text-slate-500">{a.candidate?.email}</p>
                  {a.candidate?.headline && <p className="text-sm">{a.candidate.headline}</p>}
                  {skills.length > 0 && (
                    <div className="mt-1 flex flex-wrap gap-1">
                      {skills.map((s) => (
                        <span key={s} className="rounded bg-slate-100 px-2 py-0.5 text-xs">{s}</span>
                      ))}
                    </div>
                  )}
                  <p className="mt-1 text-xs text-slate-400">Resume: {typeof a.resume === 'object' && a.resume ? a.resume.fileName : 'attached'}</p>
                </div>
                <span className={`whitespace-nowrap rounded-full px-2 py-1 text-xs font-medium ${STATUS_STYLE[a.status] ?? ''}`}>
                  {pretty(a.status)}
                </span>
              </div>

              <AnalysisPanel applicationId={a._id} />

              <div className="mt-3 flex flex-wrap items-center gap-2">
                {next.map((s) => (
                  <button
                    key={s}
                    onClick={() => changeStatus(a, s)}
                    className={`rounded border px-2 py-1 text-sm ${
                      s === 'rejected' ? 'border-red-300 text-red-700' : 'border-slate-300'
                    }`}
                  >
                    Move to {pretty(s)}
                  </button>
                ))}
                {next.length === 0 && <span className="text-sm text-slate-400">Final status</span>}

                {/* Only a human-shortlisted candidate can get an AI interview, and only one per application. */}
                {!interview && a.status === 'shortlisted' && (
                  <button
                    onClick={() => generateInterview(a)}
                    disabled={generatingId === a._id}
                    className="rounded border border-purple-300 px-2 py-1 text-sm text-purple-700 disabled:opacity-50"
                  >
                    {generatingId === a._id ? 'Generating questions (10-20 s)...' : 'Generate AI interview'}
                  </button>
                )}

                {interview && (
                  <Link
                    to={`/interview/${interview._id}/results`}
                    className="rounded border border-indigo-300 px-2 py-1 text-sm text-indigo-700"
                  >
                    Interview: {pretty(interview.status)} · view results
                  </Link>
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
