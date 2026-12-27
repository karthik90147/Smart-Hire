// MAIN AGENDA: the shared two-column frame for the Login and Register pages.
// Left: a deep indigo panel that says in plain words what the product does (hidden on phones).
// Right: the form, which the page passes in as `children`.
// Having it in one file means both pages always look like one family.

import { Link } from 'react-router-dom';
import { FileSearch, MessageSquareText, Sparkles, UserCheck } from 'lucide-react';

const POINTS = [
  { icon: FileSearch, text: 'AI reads each resume and shows how it fits the job.' },
  { icon: MessageSquareText, text: 'Short text interviews, scored question by question.' },
  { icon: UserCheck, text: 'A person makes every hiring decision.' },
];

export default function AuthShell({ title, subtitle, children }) {
  return (
    <main className="grid min-h-screen lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
      <aside className="hidden flex-col justify-between bg-brand-900 p-12 text-white lg:flex">
        <Link to="/jobs" className="flex items-center gap-2">
          <span className="grid h-9 w-9 place-items-center rounded-lg bg-white/15">
            <Sparkles className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-lg font-bold">AI SmartHire</span>
        </Link>

        <div>
          <h2 className="max-w-sm text-3xl font-bold leading-tight">
            Hiring that shows its reasoning.
          </h2>
          <ul className="mt-8 space-y-5">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-start gap-3 text-indigo-100">
                <span className="mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-lg bg-white/10">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="max-w-xs text-sm leading-relaxed">{text}</span>
              </li>
            ))}
          </ul>
        </div>

        <p className="text-xs text-indigo-200">Built with the MERN stack and Gemini.</p>
      </aside>

      <section className="grid place-items-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-md">
          <Link to="/jobs" className="mb-8 flex items-center gap-2 lg:hidden">
            <span className="grid h-8 w-8 place-items-center rounded-lg bg-brand-600 text-white">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
            </span>
            <span className="font-bold">AI SmartHire</span>
          </Link>

          <h1 className="text-3xl font-bold">{title}</h1>
          {subtitle && <p className="mt-2 text-sm text-muted">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </section>
    </main>
  );
}
