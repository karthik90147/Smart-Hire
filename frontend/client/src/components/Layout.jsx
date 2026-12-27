// MAIN AGENDA: the frame around every normal page: the top bar, the content area and a footer.
// <Outlet /> is the hole where the page chosen by the router appears.

import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function Layout() {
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
