import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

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
      skills: form.skills.split(',').map(s => s.trim()).filter(Boolean),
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
      const res = await api.put(`/jobs/${job._id}`, { status });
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

  const input = 'w-full rounded border border-slate-300 p-2';

  return (
    <div className="space-y-8">
      {message.text && (
        <p className={`rounded p-2 text-sm ${message.type === 'error' ? 'bg-red-50 text-red-700' : 'bg-green-50 text-green-700'}`}>
          {message.text}
        </p>
      )}

      <section>
        <h2 className="mb-2 text-lg font-semibold">Post a job</h2>
        <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <input className={input} name="title" placeholder="Job title" value={form.title} onChange={handleChange} required />
          <textarea className={input} name="description" rows={5} placeholder="Description" value={form.description} onChange={handleChange} required />
          <input className={input} name="skills" placeholder="Skills, separated by commas (React, Node, MongoDB)" value={form.skills} onChange={handleChange} />
          <input className={input} name="location" placeholder="Location" value={form.location} onChange={handleChange} required />
          <div className="grid grid-cols-2 gap-3">
            <select className={input} name="experienceLevel" value={form.experienceLevel} onChange={handleChange}>
              {LEVELS.map((l) => <option key={l} value={l}>{l}</option>)}
            </select>
            <select className={input} name="employmentType" value={form.employmentType} onChange={handleChange}>
              {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <button disabled={saving} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            {saving ? 'Posting...' : 'Post job'}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">My jobs</h2>
        <ul className="space-y-2">
          {jobs.map((job) => (
            <li key={job._id} className="flex items-center justify-between rounded border border-slate-200 bg-white p-3">
              <div>
                <p className="font-medium">{job.title}</p>
                <p className="text-sm text-slate-500">
                  {job.location} · <span className={job.status === 'open' ? 'text-green-700' : 'text-slate-500'}>{job.status}</span>
                </p>
              </div>
              <div className="flex gap-2 text-sm">
                <Link to={`/recruiter/jobs/${job._id}/applicants`} className="rounded border px-2 py-1">
                  Applicants
                </Link>
                <button onClick={() => toggleStatus(job)} className="rounded border px-2 py-1">
                  {job.status === 'open' ? 'Close' : 'Reopen'}
                </button>
                <button onClick={() => handleDelete(job)} className="rounded border border-red-300 px-2 py-1 text-red-700">
                  Delete
                </button>
              </div>
            </li>
          ))}
          {jobs.length === 0 && <li className="text-sm text-slate-500">You haven't posted any jobs yet.</li>}
        </ul>
      </section>
    </div>
  );
}
