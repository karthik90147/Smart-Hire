// MAIN AGENDA: log in, with two separate doors.
//   /login              a chooser: "I am a candidate" or "I am a recruiter"
//   /login/candidate    candidate login form  -> goes to /candidate
//   /login/recruiter    recruiter login form  -> goes to /recruiter
//
// Each form only accepts its own kind of account. If a recruiter types their details into the
// candidate form (or the other way round), they are logged out again and told which door to use,
// so nobody lands on a page that does not match their account. The server still enforces the
// real permissions on every request; this only keeps people on the right path.
//
// Backend call (through AuthContext.login): POST /api/auth/login, then GET /api/auth/me.

import { useState } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { ArrowRight, Briefcase, Eye, EyeOff, UserRound } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import AuthShell from '../components/AuthShell';
import Notice from '../components/Notice';

const ROLES = {
  candidate: {
    label: 'Candidate',
    icon: UserRound,
    title: 'Candidate login',
    subtitle: 'Log in to apply for jobs, check your resume and take interviews.',
    blurb: 'Apply for jobs, check your resume and take interviews.',
    home: '/candidate',
    placeholder: 'you@example.com',
  },
  recruiter: {
    label: 'Recruiter',
    icon: Briefcase,
    title: 'Recruiter login',
    subtitle: 'Log in to post jobs, review applicants and see interview results.',
    blurb: 'Post jobs, review applicants and see interview results.',
    home: '/recruiter',
    placeholder: 'you@company.com',
  },
};

function Chooser() {
  return (
    <AuthShell title="Welcome back" subtitle="Choose how you use AI SmartHire.">
      <div className="space-y-3">
        {Object.entries(ROLES).map(([key, r]) => (
          <Link key={key} to={`/login/${key}`} className="card flex items-center gap-4 p-5 transition-colors hover:border-brand-500">
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
              <r.icon className="h-5 w-5" aria-hidden="true" />
            </span>
            <span className="flex-1">
              <span className="block font-bold">I am a {r.label.toLowerCase()}</span>
              <span className="block text-sm text-muted">{r.blurb}</span>
            </span>
            <ArrowRight className="h-4 w-4 text-muted" aria-hidden="true" />
          </Link>
        ))}
      </div>
      <p className="mt-6 text-center text-sm text-muted">
        New here? <Link to="/register" className="link">Create an account</Link>
      </p>
    </AuthShell>
  );
}

function LoginForm({ role }) {
  const config = ROLES[role];
  const other = role === 'candidate' ? 'recruiter' : 'candidate';
  const { login, logout } = useAuth();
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
      if (user.role !== role) {
        logout(); // wrong door: undo the login
        setError(
          user.role === 'candidate' || user.role === 'recruiter'
            ? `This is a ${user.role} account. Please use the ${user.role} login instead.`
            : 'This account cannot log in here.'
        );
        return;
      }
      navigate(config.home);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not log in');
    } finally {
      setBusy(false);
    }
  }

  return (
    <AuthShell title={config.title} subtitle={config.subtitle}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <Notice>{error}</Notice>

        <div>
          <label htmlFor="email" className="label">Email</label>
          <input id="email" className="input" type="email" autoComplete="email" placeholder={config.placeholder}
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
          {busy ? 'Logging in...' : `Log in as ${config.label.toLowerCase()}`}
        </button>

        <div className="space-y-1 text-center text-sm text-muted">
          <p>New here? <Link to="/register" className="link">Create an account</Link></p>
          <p>Not a {role}? <Link to={`/login/${other}`} className="link">Log in as a {other}</Link></p>
        </div>
      </form>
    </AuthShell>
  );
}

export default function Login() {
  const { role } = useParams();
  if (!role) return <Chooser />;
  if (!ROLES[role]) return <Navigate to="/login" replace />;
  return <LoginForm role={role} />;
}
