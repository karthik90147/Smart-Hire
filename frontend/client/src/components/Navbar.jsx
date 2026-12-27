// MAIN AGENDA: the top menu bar. It changes with who is logged in:
//   visitor    -> Jobs, Login, Register
//   candidate  -> Jobs, My page, Profile, Logout
//   recruiter  -> Jobs, My jobs, Dashboard, Profile, Logout
// It is shown on every page inside <Layout />.

import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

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
    `rounded px-2 py-1 text-sm ${isActive ? 'bg-indigo-50 font-medium text-indigo-700' : 'text-slate-600 hover:text-slate-900'}`;

  return (
    <nav className="border-b border-slate-200 bg-white">
      <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 p-3">
        <Link to="/jobs" className="text-lg font-bold text-indigo-600">AI SmartHire</Link>

        <div className="flex flex-wrap items-center gap-1">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end className={linkClass}>{l.label}</NavLink>
          ))}

          {user ? (
            <>
              <span className="ml-2 hidden text-sm text-slate-500 sm:inline">{user.name}</span>
              <button onClick={handleLogout} className="ml-2 rounded border border-slate-300 px-2 py-1 text-sm">
                Logout
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={linkClass}>Login</NavLink>
              <NavLink to="/register" className={linkClass}>Register</NavLink>
            </>
          )}
        </div>
      </div>
    </nav>
  );
}
