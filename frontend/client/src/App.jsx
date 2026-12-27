import { Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Layout from './components/Layout';
import ProtectedRoute from './components/ProtectedRoute';
import { useAuth } from './context/AuthContext';
import Jobs from './pages/Jobs';
import JobDetails from './pages/JobDetails';
import Candidate from './pages/Candidate';
import Recruiter from './pages/Recruiter';
import Applicants from './pages/Applicants';
import AnalysisPanel from './components/AnalysisPanel';

function Placeholder({ title }) {
  const { user, logout } = useAuth();
  return (
    <main className="p-6">
      <h1 className="text-xl font-semibold">{title}</h1>
      <p className="mt-2">Logged in as {user?.name} ({user?.role})</p>
      <button onClick={logout} className="mt-4 rounded bg-slate-800 px-3 py-1 text-white">Log out</button>
    </main>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route element={<Layout />}>

        <Route path="/jobs" element={<Jobs />} />
        <Route path="/jobs/:id" element={<JobDetails />} />
        <Route
          path="/recruiter"
          element={
            <ProtectedRoute role="recruiter">
              <Recruiter />
            </ProtectedRoute>
            
          }
        />
        <Route
          path="/recruiter/jobs/:jobId/applicants"
          element={
            <ProtectedRoute role="recruiter">
              <Applicants />
            </ProtectedRoute>
          }
        />
        <Route
          path="/candidate"
          element={
            <Candidate />
          }
        />
      </Route>

      <Route path="*" element={<Navigate to="/jobs" replace />} />
      <Route path="/interview/:id" element={<InterviewRoom />} />
    </Routes>
  );
}
