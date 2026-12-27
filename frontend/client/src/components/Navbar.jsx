// MAIN AGENDA: the sticky top bar. It changes with who is logged in:
//   visitor    -> Jobs, Log in, Sign up
//   candidate  -> Jobs, My page, Profile, user badge, Log out
//   recruiter  -> Jobs, My jobs, Dashboard, Profile, user badge, Log out
// It is shown on every page inside <Layout />.

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { LogOut, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './ui';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate('/login');
  }

  const links = [{ to: '/jobs', label: 'Jobs' }];
  if (user?.role === 'candidate') links.push({ to: '/candidate', label: 'My page' });
  if (user?.role === 'recruiter') {
    links.push({ to: '/recruiter', label: 'My jobs' });
    links.push({ to: '/recruiter/dashboard', label: 'Dashboard' });
  }
  if (user) links.push({ to: '/profile', label: 'Profile' });

  // NavLink tells us isActive, so the current page is highlighted. `end` stops
  // "/recruiter" from also lighting up on "/recruiter/dashboard".
  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-lg px-3 py-1.5 text-sm font-medium transition-colors ${
      isActive ? 'bg-brand-50 text-brand-700' : 'text-muted hover:bg-slate-100 hover:text-ink'
    }`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/85 backdrop-blur">
      <nav className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-3 sm:px-6">
        <Link to="/jobs" className="flex shrink-0 items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
            <Sparkles className="h-4 w-4" aria-hidden="true" />
          </span>
          <span className="text-base font-bold">AI SmartHire</span>
        </Link>

        <div className="flex min-w-0 flex-1 items-center gap-1 overflow-x-auto sm:ml-4">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass}>{l.label}</NavLink>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <>
              <div className="hidden items-center gap-2 sm:flex">
                <Avatar name={user.name} className="h-8 w-8 text-xs" />
                <div className="leading-tight">
                  <p className="text-sm font-semibold">{user.name}</p>
                  <p className="text-xs capitalize text-muted">{user.role}</p>
                </div>
              </div>
              <button onClick={handleLogout} className="btn btn-secondary btn-sm" aria-label="Log out">
                <LogOut className="h-4 w-4" aria-hidden="true" />
                <span className="hidden sm:inline">Log out</span>
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Log in</NavLink>
              <Link to="/register" className="btn btn-primary btn-sm">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
