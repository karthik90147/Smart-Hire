import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import api from '../services/api';
import ApplyBox from '../components/ApplyBox';

export default function JobDetails() {
  const { id } = useParams();       // the :id from the URL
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

  if (error) return <p className="rounded bg-red-50 p-2 text-red-700">{error}</p>;
  if (!job) return <p className="text-slate-500">Loading...</p>;

  return (
    <div className="space-y-4">
      <Link to="/jobs" className="text-sm text-indigo-600">← Back to jobs</Link>
      <h1 className="text-2xl font-semibold">{job.title}</h1>
      <p className="text-slate-500">{job.location} · {job.employmentType} · {job.experienceLevel}</p>
      {/* TODO 5: show the skills as small badges, like on the list page */}
      <p className="whitespace-pre-line text-slate-700">{job.description}</p>
      <ApplyBox jobId={job._id} />
    </div>
  );
}
