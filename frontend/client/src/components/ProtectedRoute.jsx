// MAIN AGENDA: the door guard of the frontend.
// It decides who may see a page:
//   not logged in            -> sent to /login
//   logged in, wrong role    -> sent to /jobs
//   logged in, allowed role  -> the page is shown
//
// Usage in App.jsx:  <Route element={<ProtectedRoute roles={['recruiter']} />}> ...pages... </Route>
// With no `roles` it only checks that the user is logged in.
//
// IMPORTANT: this only hides pages. The real security is on the server, which checks the
// token and role on every API call. A person who bypasses this guard still gets 401/403 there.

import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from './ui';

export default function ProtectedRoute({ roles, role, children }) {
  const { user, loading } = useAuth();
  const location = useLocation();
  const allowed = roles ?? (role ? [role] : null);

  // While AuthContext is still checking the saved token, don't redirect yet.
  if (loading) {
    return (
      <div className="grid min-h-[40vh] place-items-center" role="status" aria-label="Loading">
        <Spinner className="h-7 w-7" />
      </div>
    );
  }

  if (!user) return <Navigate to="/login" replace state={{ from: location }} />;

  if (allowed && !allowed.includes(user.role)) return <Navigate to="/jobs" replace />;

  // <Outlet /> renders the nested routes; `children` supports the wrapper style too.
  return children ?? <Outlet />;
}
