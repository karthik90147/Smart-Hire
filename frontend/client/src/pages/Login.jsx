// MAIN AGENDA: let an existing user log in. On success the user goes to their own home page:
// recruiters to /recruiter, candidates to /candidate.
//
// Backend call (through AuthContext.login): POST /api/auth/login, then GET /api/auth/me.

import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import Notice from '../components/Notice';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault(); // stop the browser reloading the page
    setError('');
    setBusy(true);
    try {
      const user = await login(email, password);
      navigate(user.role === 'recruiter' ? '/recruiter' : '/candidate');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title="Welcome back" subtitle="Log in to continue to your jobs, applications and interviews.">
      <form onSubmit={handleSubmit} className="space-y-5">
        <Notice>{error}</Notice>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" className="input" type="email" autoComplete="email" placeholder="you@example.com"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
        </div>

        <div>
          <label htmlFor="password" className="label">Password</label>
          <div className="relative">
            <input id="password" className="input pr-11" type={showPassword ? 'text' : 'password'} autoComplete="current-password"
              placeholder="Your password" value={password} onChange={(e) => setPassword(e.target.value)} required />
            <button type="button" onClick={() => setShowPassword((s) => !s)}
              className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted hover:text-ink"
              aria-label={showPassword ? 'Hide password' : 'Show password'}>
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <button disabled={busy} className="btn btn-primary w-full py-3">
          {busy ? 'Logging in...' : 'Log in'}
        </button>

        <p className="text-center text-sm text-muted">
          New here? <Link to="/register" className="link">Create an account</Link>
        </p>
      </form>
    </AuthShell>
  );
}
