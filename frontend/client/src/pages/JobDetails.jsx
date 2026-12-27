// MAIN AGENDA: the full page of one job: what the role is, the skills wanted, and (for candidates)
// the Apply box on the side. The job id comes from the address bar (/jobs/:id).
//
// Backend call: GET /api/jobs/:id  (public)

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Briefcase, Clock, MapPin } from 'lucide-react';
import api from '../services/api';
import ApplyBox from '../components/ApplyBox';
import Notice from '../components/Notice';
import { Spinner } from '../components/ui';

export default function JobDetails() {
  const { id } = useParams(); // the :id from the URL
  const [job, setJob] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadJob = async () => {
      try {
        const res = await api.get(`/jobs/${id}`);
        setJob(res.data);
      } catch (err) {
        setError(err.response?.data?.message || 'Could not load the job');
      }
    };

    loadJob();
  }, [id]);

  if (error) {
    return (
      <div className="space-y-4">
        <Notice>{error}</Notice>
        <Link to="/jobs" className="link text-sm">Back to jobs</Link>
      </div>
    );
  }
  if (!job) {
    return <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div>;
  }

  return (
    <div className="space-y-5">
      <Link to="/jobs" className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
        <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back to jobs
      </Link>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_340px]">
        <article className="card p-6 sm:p-8">
          <div className="flex items-start gap-4">
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-brand-50 text-2xl font-bold text-brand-700" aria-hidden="true">
              {job.title?.[0]?.toUpperCase() ?? '?'}
            </span>
            <div>
              <h1 className="text-2xl font-bold sm:text-3xl">{job.title}</h1>
              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted">
                <span className="inline-flex items-center gap-1.5"><MapPin className="h-4 w-4" aria-hidden="true" />{job.location}</span>
                <span className="inline-flex items-center gap-1.5"><Briefcase className="h-4 w-4" aria-hidden="true" />{job.employmentType}</span>
                <span className="inline-flex items-center gap-1.5 capitalize"><Clock className="h-4 w-4" aria-hidden="true" />{job.experienceLevel}</span>
              </div>
            </div>
          </div>

          {job.skills?.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-2 text-sm font-bold">Skills</h2>
              <div className="flex flex-wrap gap-1.5">
                {job.skills.map((s) => <span key={s} className="chip">{s}</span>)}
              </div>
            </div>
          )}

          <div className="mt-6 border-t border-line pt-6">
            <h2 className="mb-2 text-sm font-bold">About the role</h2>
            <p className="max-w-prose whitespace-pre-line leading-relaxed text-slate-700">{job.description}</p>
          </div>
        </article>

        <aside className="lg:sticky lg:top-24">
          <ApplyBox jobId={job._id} />
        </aside>
      </div>
    </div>
  );
}
