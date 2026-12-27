import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

export default function Register() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'candidate' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  // One handler for all fields: the input's `name` says which field to update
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
      navigate(response.data.role === 'candidate' ? '/jobs' : '/post-job');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not register');
    } finally {
      setBusy(false);
    }
  }

  const input = 'w-full rounded border border-slate-300 p-2';

  return (
    <main className="min-h-screen grid place-items-center bg-slate-50 p-4">
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4 rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-slate-900">Create an account</h1>
        {error && <p className="rounded bg-red-50 p-2 text-sm text-red-700">{error}</p>}
        <input className={input} name="name" placeholder="Full name" value={form.name} onChange={handleChange} required />
        <input className={input} name="email" type="email" placeholder="Email" value={form.email} onChange={handleChange} required />
        <input className={input} name="password" type="password" placeholder="Password (8+ characters)" value={form.password} onChange={handleChange} required />
        <select className={input} name="role" value={form.role} onChange={handleChange}>
          <option value="candidate">I'm looking for a job</option>
          <option value="recruiter">I'm hiring</option>
        </select>
        <button disabled={busy} className="w-full rounded bg-indigo-600 p-2 font-medium text-white disabled:opacity-50">
          {busy ? 'Creating...' : 'Sign up'}
        </button>
        <p className="text-center text-sm text-slate-600">
          Already have an account? <Link to="/login" className="text-indigo-600">Log in</Link>
        </p>
      </form>
    </main>
  );
}