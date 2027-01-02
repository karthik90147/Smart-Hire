// MAIN AGENDA: the left navigation for logged-in users (recruiters and candidates).
//   - logo, a job search box, the menu for your role, and your name with a Log out button at the bottom
//   - on phones it turns into a top bar with a menu button that opens the same menu
// The menu items differ by role, because each role has different jobs to do:
//   recruiter: Dashboard, My jobs, Job board, Profile
//   candidate: Overview, Job board, Resume tools, Learning plan, Profile

import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3, BookOpen, Briefcase, Gauge, LayoutDashboard, LogOut, Menu, Search, Sparkles, Store, UserRound, X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { Avatar } from './ui';

const MENUS = {
  recruiter: [
    { to: '/recruiter/dashboard', label: 'Dashboard', icon: BarChart3 },
    { to: '/recruiter', label: 'My jobs', icon: Briefcase },
    { to: '/jobs', label: 'Job board', icon: Store },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ],
  candidate: [
    { to: '/candidate', label: 'Overview', icon: LayoutDashboard },
    { to: '/jobs', label: 'Job board', icon: Store },
    { to: '/profile?tab=tools', label: 'Resume tools', icon: Gauge },
    { to: '/profile?tab=learning', label: 'Learning plan', icon: BookOpen },
    { to: '/profile', label: 'Profile', icon: UserRound },
  ],
};

// "/profile" and "/profile?tab=tools" are the same route, so NavLink cannot tell them apart.
// We decide "active" ourselves from the path AND the ?tab part.
function isActiveItem(item, location) {
  const [path, query = ''] = item.to.split('?');
  const here = location.pathname;

  if (path === '/profile') {
    if (here !== '/profile') return false;
    const wanted = new URLSearchParams(query).get('tab') || 'details';
    const current = new URLSearchParams(location.search).get('tab') || 'details';
    return wanted === current;
  }
  if (path === '/jobs') return here === '/jobs' || here.startsWith('/jobs/');
  if (path === '/recruiter') return here === '/recruiter' || here.startsWith('/recruiter/jobs/');
  return here === path;
}

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const items = MENUS[user.role] ?? MENUS.candidate;

  useEffect(() => { setOpen(false); }, [location.pathname, location.search]);

  function handleLogout() {
    logout();
    navigate('/login');
  }

  function handleSearch(e) {
    e.preventDefault();
    const q = search.trim();
    navigate(q ? `/jobs?search=${encodeURIComponent(q)}` : '/jobs');
  }

  const menu = (
    <>
      <form onSubmit={handleSearch} role="search" className="relative">
        <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
        <input
          className="input rounded-full bg-slate-50 py-2 pl-10" placeholder="Search jobs" aria-label="Search jobs"
          value={search} onChange={(e) => setSearch(e.target.value)}
        />
      </form>

      <nav aria-label="Main" className="mt-6 space-y-1">
        {items.map((item) => {
          const active = isActiveItem(item, location);
          return (
            <NavLink
              key={item.to} to={item.to} aria-current={active ? 'page' : undefined}
              className={`flex items-center gap-3 rounded-full px-4 py-2.5 text-sm font-medium transition-colors ${
                active ? 'bg-brand-600 text-white shadow-sm' : 'text-muted hover:bg-slate-100 hover:text-ink'
              }`}
            >
              <item.icon className="h-[18px] w-[18px]" aria-hidden="true" />
              {item.label}
            </NavLink>
          );
        })}
      </nav>

      <div className="mt-auto pt-6">
        <div className="flex items-center gap-3 rounded-2xl bg-slate-50 p-3">
          <Avatar name={user.name} className="h-10 w-10 text-sm" />
          <div className="min-w-0 flex-1 leading-tight">
            <p className="truncate text-sm font-semibold">{user.name}</p>
            <p className="text-xs capitalize text-muted">{user.role}</p>
          </div>
          <button onClick={handleLogout} className="grid h-9 w-9 place-items-center rounded-full text-muted hover:bg-white hover:text-ink" aria-label="Log out">
            <LogOut className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </>
  );

  const logo = (
    <Link to={user.role === 'recruiter' ? '/recruiter/dashboard' : '/candidate'} className="flex items-center gap-2.5">
      <span className="grid h-9 w-9 place-items-center rounded-xl bg-brand-600 text-white">
        <Sparkles className="h-[18px] w-[18px]" aria-hidden="true" />
      </span>
      <span className="text-lg font-semibold">AI SmartHire</span>
    </Link>
  );

  return (
    <>
      {/* desktop: fixed column */}
      <aside className="fixed inset-y-0 left-0 hidden w-64 flex-col border-r border-line bg-white p-5 lg:flex">
        <div className="mb-6">{logo}</div>
        {menu}
      </aside>

      {/* phone: top bar + slide-down menu */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-white/90 px-4 py-3 backdrop-blur lg:hidden">
        {logo}
        <button
          onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="mobile-menu"
          className="grid h-10 w-10 place-items-center rounded-full border border-line" aria-label={open ? 'Close menu' : 'Open menu'}
        >
          {open ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </header>
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 bottom-0 top-[61px] z-20 flex flex-col overflow-y-auto bg-white p-5 lg:hidden">
          {menu}
        </div>
      )}
    </>
  );
}
