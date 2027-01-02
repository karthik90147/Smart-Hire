// MAIN AGENDA: the frame around every normal page. <Outlet /> is the hole where the page chosen by
// the router appears.
//   logged in  -> a left sidebar (see Sidebar.jsx) and a wide content area
//   visitor    -> the simple top bar (see Navbar.jsx), so the public job board still works

import { Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from './Navbar';
import Sidebar from './Sidebar';

export default function Layout() {
  const { user } = useAuth();

  if (user) {
    return (
      <div className="min-h-screen">
        <Sidebar />
        <div className="flex min-h-screen flex-col lg:pl-64">
          <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-8 lg:py-10">
            <Outlet />
          </main>
          <footer className="py-5 text-center text-xs text-muted">AI SmartHire. AI suggests, people decide.</footer>
        </div>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <Navbar />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6">
        <Outlet />
      </main>
      <footer className="border-t border-line bg-white/60 py-5 text-center text-xs text-muted">
        AI SmartHire. AI suggests, people decide.
      </footer>
    </div>
  );
}
