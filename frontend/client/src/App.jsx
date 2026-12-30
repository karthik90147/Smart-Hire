// MAIN AGENDA: the map of the whole website. Each <Route> says "when the address bar shows
// this path, show this page". Groups of routes are wrapped in guards:
//
//   public            /login /login/candidate /login/recruiter /register /jobs /jobs/:id
//   recruiter only    /recruiter  /recruiter/dashboard  /recruiter/jobs/:jobId/applicants
//   candidate only    /candidate  /interview/:id
//   any logged in     /profile    /interview/:id/results
//
// <Layout /> draws the Navbar and an <Outlet /> where the chosen page appears.
//
// NOTE: keep the paths of Jobs and JobDetails the same as the links you already use
// (/jobs and /jobs/:id). If your JobDetails reads a different param name, change it here.

import { BrowserRouter, Navigate, Route, Routes, useInRouterContext } from 'react-router-dom';

import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';

import Login from './pages/Login';
import Register from './pages/Register';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Recruiter from './pages/Recruiter';
import Applicants from './pages/Applicants';
import Dashboard from './pages/Dashboard';
import Candidate from './pages/Candidate';
import InterviewRoom from './pages/InterviewRoom';
import InterviewResults from './pages/InterviewResults';
import Profile from './pages/Profile';

function AppRoutes() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/login/:role" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<Layout />}>
        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />

        <Route element={<ProtectedRoute roles={['recruiter']} />}>
          <Route path="/recruiter" element={<Recruiter />} />
          <Route path="/recruiter/dashboard" element={<Dashboard />} />
          <Route path="/recruiter/jobs/:jobId/applicants" element={<Applicants />} />
        </Route>

        <Route element={<ProtectedRoute roles={['candidate']} />}>
          <Route path="/candidate" element={<Candidate />} />
          <Route path="/interview/:id" element={<InterviewRoom />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/interview/:id/results" element={<InterviewResults />} />
          <Route path="/profile" element={<Profile />} />
        </Route>

        <Route path="/" element={<Navigate to="/jobs" replace />} />
        <Route path="*" element={<Navigate to="/jobs" replace />} />
      </Route>
    </Routes>
  );
}

export default function App() {
  // If main.jsx already wraps the app in <BrowserRouter>, use it. Otherwise add one here.
  // This way the file works with either way of setting up the project.
  const alreadyInRouter = useInRouterContext();
  return alreadyInRouter ? <AppRoutes /> : <BrowserRouter><AppRoutes /></BrowserRouter>;
}
