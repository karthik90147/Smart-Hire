import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [filters, setFilters] = useState({ search: '', experienceLevel: '', employmentType: '', location: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Wait 400 ms after the last keystroke, so we don't call the API for every letter
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
        const res = await api.get('/jobs', { params });
        setJobs(res.data);
      } catch (err) {
        setError('Could not load jobs');
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer);   // cancel the old timer when filters change again
  }, [filters]);

  function handleChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  const box = 'rounded border border-slate-300 p-2';

  return (
    <div>
      <h1 className="mb-4 text-2xl font-semibold">Open jobs</h1>

      <div className="mb-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <input className={box} name="search" placeholder="Title or skill" value={filters.search} onChange={handleChange} />
        <input className={box} name="location" placeholder="Location" value={filters.location} onChange={handleChange} />
        <select className={box} name="experienceLevel" value={filters.experienceLevel} onChange={handleChange}>
          <option value="">Any level</option>
          <option value="fresher">Fresher</option>
          <option value="junior">Junior</option>
          <option value="mid">Mid</option>
          <option value="senior">Senior</option>
        </select>
        <select className={box} name="employmentType" value={filters.employmentType} onChange={handleChange}>
          <option value="">Any type</option>
          <option value="full-time">Full-time</option>
          <option value="part-time">Part-time</option>
          <option value="internship">Internship</option>
          <option value="contract">Contract</option>
        </select>
      </div>

      {error && <p className="rounded bg-red-50 p-2 text-red-700">{error}</p>}
      {loading && <p className="text-slate-500">Loading jobs...</p>}
      {!loading && !error && jobs.length === 0 && <p className="text-slate-500">No jobs match your search.</p>}

      <div className="grid gap-4 sm:grid-cols-2">
        {jobs.map((job) => (
          <Link key={job._id} to={`/jobs/${job._id}`} className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm hover:border-indigo-300">
            <h2 className="font-semibold text-slate-900">{job.title}</h2>
            <p className="text-sm text-slate-500">{job.location} · {job.employmentType} · {job.experienceLevel}</p>
            <div className="mt-2 flex flex-wrap gap-1">
              {job.skills?.slice(0, 5).map((s) => (
                <span key={s} className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-700">{s}</span>
              ))}
            </div>
          </Link>
        ))}
      </div>
    </div>
  );
}