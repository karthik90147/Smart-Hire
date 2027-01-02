// MAIN AGENDA: the public job board and the first page most visitors see.
// A search box and three filters (location, level, type) narrow down the open jobs.
// The search waits 400 ms after the last keystroke (debouncing) so we don't call the server
// for every single letter.
//
// Backend call: GET /api/jobs?search=&location=&experienceLevel=&employmentType=

import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Link } from 'react-router-dom';
import { ArrowRight, Briefcase, Clock, MapPin, SearchX, Search } from 'lucide-react';
import api from '../services/api';
import Notice from '../components/Notice';
import { EmptyState } from '../components/ui';

export default function Jobs() {
  const [jobs, setJobs] = useState([]);
  const [params] = useSearchParams();   // the sidebar search box sends people here as /jobs?search=react
  const [filters, setFilters] = useState({ search: params.get('search') || '', experienceLevel: '', employmentType: '', location: '' });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // A new search typed in the sidebar while already on this page updates the box
  const urlSearch = params.get('search') || '';
  useEffect(() => { setFilters((f) => ({ ...f, search: urlSearch })); }, [urlSearch]);

  useEffect(() => {
    // Wait 400 ms after the last keystroke, so we don't call the API for every letter
    const timer = setTimeout(async () => {
      setLoading(true);
      setError('');
      try {
        const params = Object.fromEntries(Object.entries(filters).filter(([, v]) => v));
        const res = await api.get('/jobs', { params });
        setJobs(res.data);
      } catch {
        setError('Could not load jobs');
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer); // cancel the old timer when filters change again
  }, [filters]);

  function handleChange(e) {
    setFilters({ ...filters, [e.target.name]: e.target.value });
  }

  const hasFilters = Object.values(filters).some(Boolean);

  return (
    <div className="space-y-8">
      {/* ---------- search band ---------- */}
      <section className="card p-6 sm:p-8">
        <h1 className="max-w-2xl text-3xl font-bold sm:text-4xl">Find a role that fits your skills</h1>
        <p className="mt-2 max-w-xl text-muted">
          Search open jobs, upload your resume once, and see how you match before you interview.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1.4fr_1fr_1fr]">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input className="input pl-10" name="search" aria-label="Search by title or skill" placeholder="Job title or skill" value={filters.search} onChange={handleChange} />
          </div>
          <div className="relative">
            <MapPin className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
            <input className="input pl-10" name="location" aria-label="Location" placeholder="Location" value={filters.location} onChange={handleChange} />
          </div>
          <select className="input" name="experienceLevel" aria-label="Experience level" value={filters.experienceLevel} onChange={handleChange}>
            <option value="">Any level</option>
            <option value="fresher">Fresher</option>
            <option value="junior">Junior</option>
            <option value="mid">Mid</option>
            <option value="senior">Senior</option>
          </select>
          <select className="input" name="employmentType" aria-label="Employment type" value={filters.employmentType} onChange={handleChange}>
            <option value="">Any type</option>
            <option value="full-time">Full-time</option>
            <option value="part-time">Part-time</option>
            <option value="internship">Internship</option>
            <option value="contract">Contract</option>
          </select>
        </div>
      </section>

      {/* ---------- results ---------- */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-bold">
            {loading ? 'Searching...' : `${jobs.length} open ${jobs.length === 1 ? 'role' : 'roles'}`}
          </h2>
          {hasFilters && (
            <button className="link text-sm" onClick={() => setFilters({ search: '', experienceLevel: '', employmentType: '', location: '' })}>
              Clear filters
            </button>
          )}
        </div>

        <Notice>{error}</Notice>

        {loading && (
          <div className="grid gap-4 sm:grid-cols-2" aria-hidden="true">
            {[0, 1, 2, 3].map((i) => (
              <div key={i} className="card h-36 animate-pulse p-5">
                <div className="h-4 w-2/3 rounded bg-slate-200" />
                <div className="mt-3 h-3 w-1/2 rounded bg-slate-100" />
                <div className="mt-5 flex gap-2"><div className="h-6 w-16 rounded-lg bg-slate-100" /><div className="h-6 w-16 rounded-lg bg-slate-100" /></div>
              </div>
            ))}
          </div>
        )}

        {!loading && !error && jobs.length === 0 && (
          <EmptyState icon={SearchX} title="No jobs match your search">
            Try a shorter keyword, or clear the filters to see every open role.
          </EmptyState>
        )}

        {!loading && (
          <div className="grid gap-4 sm:grid-cols-2">
            {jobs.map((job) => (
              <Link key={job._id} to={`/jobs/${job._id}`}
                className="card group flex flex-col p-5 transition-shadow hover:shadow-pop">
                <div className="flex items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-lg font-bold text-brand-700" aria-hidden="true">
                    {job.title?.[0]?.toUpperCase() ?? '?'}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-base font-bold group-hover:text-brand-700">{job.title}</h3>
                    <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted">
                      <span className="inline-flex items-center gap-1"><MapPin className="h-3.5 w-3.5" aria-hidden="true" />{job.location}</span>
                      <span className="inline-flex items-center gap-1"><Briefcase className="h-3.5 w-3.5" aria-hidden="true" />{job.employmentType}</span>
                      <span className="inline-flex items-center gap-1 capitalize"><Clock className="h-3.5 w-3.5" aria-hidden="true" />{job.experienceLevel}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-1.5">
                  {job.skills?.slice(0, 4).map((s) => <span key={s} className="chip">{s}</span>)}
                  {job.skills?.length > 4 && <span className="chip-neutral">+{job.skills.length - 4}</span>}
                </div>

                <span className="mt-4 inline-flex items-center gap-1 text-sm font-semibold text-brand-600">
                  View role <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                </span>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
