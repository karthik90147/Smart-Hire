// MAIN AGENDA: the recruiter's job desk. Left: a form to post a new job. Right: all of your jobs
// (open and closed) with buttons to see applicants, close or reopen, and delete.
//
// Backend calls: GET /api/jobs/mine, POST /api/jobs, PUT /api/jobs/:id (status), DELETE /api/jobs/:id
// The server checks that you own a job before it lets you change or delete it.

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { BarChart3, Briefcase, Lock, LockOpen, MapPin, Trash2, Users } from 'lucide-react';
import api from '../services/api';
import Notice from '../components/Notice';
import { EmptyState, PageHeader } from '../components/ui';

const LEVELS = ['fresher', 'junior', 'mid', 'senior'];
const TYPES = ['full-time', 'part-time', 'internship', 'contract'];

const EMPTY_FORM = {
  title: '', description: '', skills: '', location: '',
  experienceLevel: LEVELS[0], employmentType: TYPES[0],
};

export default function Recruiter() {
  const [jobs, setJobs] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  async function loadJobs() {
    try {
      const res = await api.get('/jobs/mine');
      setJobs(res.data);
    } catch {
      setMessage({ type: 'error', text: 'Could not load your jobs' });
    }
  }

  useEffect(() => { loadJobs(); }, []);

  // One handler for every input: the input's name matches the key in `form`.
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage({ type: '', text: '' });

    // The skills input is one comma-separated string, but the server wants an array.
    const payload = {
      ...form,
      skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
    };
    try {
      await api.post('/jobs', payload);
      setForm(EMPTY_FORM);
      setMessage({ type: 'success', text: 'Job posted' });
      await loadJobs();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not post the job' });
    } finally {
      setSaving(false);
    }
  }

  async function toggleStatus(job) {
    const status = job.status === 'open' ? 'closed' : 'open';
    try {
      await api.put(`/jobs/${job._id}`, { status });
      await loadJobs();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not update the job' });
    }
  }

  async function handleDelete(job) {
    // Deleting also removes the applications, analyses and interviews of that job, so always ask first.
    if (!window.confirm(`Delete "${job.title}" and all its applications? This cannot be undone.`)) return;
    try {
      await api.delete(`/jobs/${job._id}`);
      await loadJobs();
    } catch (err) {
      setMessage({ type: 'error', text: err.response?.data?.message || 'Could not delete the job' });
    }
  }

  return (
    <div>
      <PageHeader
        title="My jobs"
        subtitle="Post a role, then review who applied."
        action={<Link to="/recruiter/dashboard" className="btn btn-secondary btn-sm"><BarChart3 className="h-4 w-4" aria-hidden="true" /> View dashboard</Link>}
      />

      <div className="mb-6"><Notice type={message.type}>{message.text}</Notice></div>

      <div className="grid items-start gap-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        {/* ---------- post a job ---------- */}
        <section className="card p-5 lg:sticky lg:top-24">
          <h2 className="mb-4 text-lg font-bold">Post a job</h2>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label htmlFor="title" className="label">Job title</label>
              <input id="title" className="input" name="title" placeholder="e.g. MERN stack developer" value={form.title} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="description" className="label">Description</label>
              <textarea id="description" className="input" name="description" rows={5} placeholder="What will this person work on?" value={form.description} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="skills" className="label">Skills</label>
              <input id="skills" className="input" name="skills" placeholder="React, Node, MongoDB" value={form.skills} onChange={handleChange} />
              <p className="mt-1 text-xs text-muted">Separate skills with commas.</p>
            </div>
            <div>
              <label htmlFor="location" className="label">Location</label>
              <input id="location" className="input" name="location" placeholder="e.g. Hyderabad or Remote" value={form.location} onChange={handleChange} required />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="experienceLevel" className="label">Level</label>
                <select id="experienceLevel" className="input capitalize" name="experienceLevel" value={form.experienceLevel} onChange={handleChange}>
                  {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="employmentType" className="label">Type</label>
                <select id="employmentType" className="input capitalize" name="employmentType" value={form.employmentType} onChange={handleChange}>
                  {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
            </div>
            <button disabled={saving} className="btn btn-primary w-full">
              {saving ? 'Posting...' : 'Post job'}
            </button>
          </form>
        </section>

        {/* ---------- my jobs ---------- */}
        <section>
          <h2 className="mb-3 text-lg font-bold">Your postings ({jobs.length})</h2>
          <ul className="space-y-3">
            {jobs.map((job) => {
              const open = job.status === 'open';
              return (
                <li key={job._id} className="card p-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <h3 className="truncate font-bold">{job.title}</h3>
                        <span className={`rounded-full px-2 py-0.5 text-xs font-semibold ring-1 ring-inset ${
                          open ? 'bg-emerald-50 text-emerald-700 ring-emerald-200' : 'bg-slate-100 text-slate-600 ring-slate-200'
                        }`}>{job.status}</span>
                      </div>
                      <p className="mt-1 flex items-center gap-1 text-sm text-muted">
                        <MapPin className="h-3.5 w-3.5" aria-hidden="true" /> {job.location}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <Link to={`/recruiter/jobs/${job._id}/applicants`} className="btn btn-soft btn-sm">
                        <Users className="h-3.5 w-3.5" aria-hidden="true" /> Applicants
                      </Link>
                      <button onClick={() => toggleStatus(job)} className="btn btn-secondary btn-sm">
                        {open ? <Lock className="h-3.5 w-3.5" aria-hidden="true" /> : <LockOpen className="h-3.5 w-3.5" aria-hidden="true" />}
                        {open ? 'Close' : 'Reopen'}
                      </button>
                      <button onClick={() => handleDelete(job)} className="btn btn-danger btn-sm" aria-label={`Delete ${job.title}`}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" /> Delete
                      </button>
                    </div>
                  </div>
                </li>
              );
            })}
            {jobs.length === 0 && (
              <li>
                <EmptyState icon={Briefcase} title="You haven't posted any jobs yet">
                  Fill in the form to publish your first role. Candidates see it on the job board right away.
                </EmptyState>
              </li>
            )}
          </ul>
        </section>
      </div>
    </div>
  );
}
