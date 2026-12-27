import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    
    logout();
    navigate('/login');
  }

  return (
    <header className="border-b border-slate-200 bg-white">
      <nav className="mx-auto flex max-w-5xl items-center justify-between p-4">
        <Link to="/" className="text-lg font-semibold text-indigo-600">AI SmartHire</Link>
        <div className="flex items-center gap-4 text-sm">
          <Link to="/jobs">Jobs</Link>
          {user?.role === 'recruiter' ? (
            <Link to="/recruiter" className="text-slate-600 hover:text-indigo-600">
              Dashboard
            </Link>
          ) : user?.role === 'candidate' ? (
            <Link to="/candidate" className="text-slate-600 hover:text-indigo-600">
              My applications
            </Link>
          ) : null}
          {user ? (
            <>
              <span className="text-slate-500">{user.name}</span>
              <button onClick={handleLogout} className="rounded bg-slate-800 px-3 py-1 text-white">Log out</button>
            </>
          ) : (
            <>
              <Link to="/login">Log in</Link>
              <Link to="/register" className="rounded bg-indigo-600 px-3 py-1 text-white">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}