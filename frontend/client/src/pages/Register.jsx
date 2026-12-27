// MAIN AGENDA: create a new account as a candidate (looking for a job) or a recruiter (hiring).
// After registering, the user is logged in automatically and sent to their home page.
// (The server never lets anyone register as an admin; it only accepts these two roles.)
//
// Backend calls: POST /api/auth/register, then POST /api/auth/login via AuthContext.login.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Briefcase, Search } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import Notice from '../components/Notice';

const ROLES = [
  { value: 'candidate', title: 'I am looking for a job', hint: 'Upload a resume and apply', icon: Search },
  { value: 'recruiter', title: 'I am hiring', hint: 'Post jobs and review applicants', icon: Briefcase },
];

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // One handler for all text fields: the input's `name` says which field to update
  function handleChange(e) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');

    if (form.password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setBusy(true);
    try {
      const response = await api.post('/auth/register', form);
      await login(form.email, form.password);
      navigate(response.data.role === 'recruiter' ? '/recruiter' : '/jobs');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not register');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Create your account" subtitle="It takes a minute. Pick the option that describes you.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Notice>{error}</Notice>

        <fieldset>
          <legend className="label">I am...</legend>
          <div className="grid gap-3 sm:grid-cols-2">
            {ROLES.map(({ value, title, hint, icon: Icon }) => {
              const selected = form.role === value;
              return (
                <button
                  key={value} type="button" aria-pressed={selected}
                  onClick={() => setForm({ ...form, role: value })}
                  className={`rounded-xl border p-3.5 text-left transition-colors ${
                    selected ? 'border-brand-600 bg-brand-50 ring-4 ring-brand-100' : 'border-line bg-white hover:border-slate-300'
                  }`}
                >
                  <Icon className={`mb-2 h-5 w-5 ${selected ? 'text-brand-600' : 'text-muted'}`} aria-hidden="true" />
                  <span className="block text-sm font-semibold">{title}</span>
                  <span className="block text-xs text-muted">{hint}</span>
                </button>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor="name" className="label">Full name</label>
          <input id="name" className="input" name="name" autoComplete="name" value={form.name} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" className="input" name="email" type="email" autoComplete="email" placeholder="you@example.com" value={form.email} onChange={handleChange} required />
        </div>
        <div>
          <label htmlFor="password" className="label">Password</label>
          <input id="password" className="input" name="password" type="password" autoComplete="new-password" value={form.password} onChange={handleChange} required />
          <p className="mt-1.5 text-xs text-muted">At least 8 characters.</p>
        </div>

        <button disabled={busy} className="btn btn-primary w-full py-3">
          {busy ? 'Creating account...' : 'Sign up'}
        </button>

        <p className="text-center text-sm text-muted">
          Already have an account? <Link to="/login" className="link">Log in</Link>
        </p>
      </form>
    </AuthShell>
  );
}
