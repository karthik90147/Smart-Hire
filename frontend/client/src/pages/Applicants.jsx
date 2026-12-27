// MAIN AGENDA: the recruiter's hiring desk for ONE job. For every applicant it shows who they
// are, and lets the recruiter (1) run the AI resume analysis, (2) move them through the hiring
// stages, (3) create the AI interview for shortlisted people, and (4) open interview results.
//
// Backend calls used:
//   GET   /api/applications/job/:jobId      the applicants (server checks you own the job)
//   GET   /api/interviews/job/:jobId        interviews of this job's applicants
//   PATCH /api/applications/:id/status      change a status (server checks allowed moves)
//   POST  /api/interviews/generate          create the AI interview for an application

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, FileText, Mail, MessageSquareText, Sparkles, Users } from 'lucide-react';
import api from '../services/api';
import AnalysisPanel from '../components/AnalysisPanel';
import Notice from '../components/Notice';
import { Avatar, EmptyState, PageHeader, Spinner, StatusBadge } from '../components/ui';
import { TRANSITIONS, pretty } from '../constants/status';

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

  if (loading) return <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div>;

  return (
    <div>
      <Link to="/recruiter" className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to my jobs
      </Link>
      <PageHeader title={`Applicants (${applications.length})`} subtitle="Review each resume, move people through the stages, and interview the ones you shortlist." />

      <div className="mb-5"><Notice type={message.type}>{message.text}</Notice></div>

      <ul className="space-y-4">
        {applications.map((a) => {
          const next = TRANSITIONS[a.status] || [];
          const interview = interviews[a._id];
          const skills = a.candidate?.skills || [];

          return (
            <li key={a._id} className="card p-5">
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <Avatar name={a.candidate?.name} className="h-11 w-11 text-sm" />
                  <div className="min-w-0">
                    <p className="font-bold">{a.candidate?.name}</p>
                    <p className="flex items-center gap-1.5 text-sm text-muted">
                      <Mail className="h-3.5 w-3.5" aria-hidden="true" /> {a.candidate?.email}
                    </p>
                    {a.candidate?.headline && <p className="mt-1 text-sm">{a.candidate.headline}</p>}
                    {skills.length > 0 && (
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {skills.map((s) => <span key={s} className="chip-neutral">{s}</span>)}
                      </div>
                    )}
                    <p className="mt-2 flex items-center gap-1.5 text-xs text-muted">
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                      Resume: {typeof a.resume === 'object' && a.resume ? a.resume.fileName : 'attached'}
                    </p>
                  </div>
                </div>
                <StatusBadge status={a.status} />
              </div>

              <AnalysisPanel applicationId={a._id} />

              <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-line pt-4">
                {next.map((s) => (
                  <button
                    key={s}
                    onClick={() => changeStatus(a, s)}
                    className={`btn btn-sm ${s === 'rejected' ? 'btn-danger' : 'btn-secondary'}`}
                  >
                    Move to {pretty(s)}
                  </button>
                ))}
                {next.length === 0 && <span className="text-sm text-muted">Final status</span>}

                {/* Only a human-shortlisted candidate can get an AI interview, and only one per application. */}
                {!interview && a.status === 'shortlisted' && (
                  <button onClick={() => generateInterview(a)} disabled={generatingId === a._id} className="btn btn-ai btn-sm">
                    <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
                    {generatingId === a._id ? 'Generating questions (10-20 s)...' : 'Generate AI interview'}
                  </button>
                )}

                {interview && (
                  <Link to={`/interview/${interview._id}/results`} className="btn btn-soft btn-sm sm:ml-auto">
                    <MessageSquareText className="h-3.5 w-3.5" aria-hidden="true" />
                    Interview: {pretty(interview.status)} · view results
                  </Link>
                )}
              </div>
            </li>
          );
        })}

        {applications.length === 0 && (
          <li>
            <EmptyState icon={Users} title="No one has applied yet">
              Applications appear here as soon as candidates apply to this job.
            </EmptyState>
          </li>
        )}
      </ul>
    </div>
  );
}
