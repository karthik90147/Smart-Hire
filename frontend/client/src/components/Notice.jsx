// MAIN AGENDA: a small message box with an icon (red for errors, green for success).
// Every page uses this one component, so messages look and sound the same everywhere.
// If `children` is empty it renders nothing, so you can always write <Notice>{message}</Notice>.

import { AlertCircle, CheckCircle2 } from 'lucide-react';

export default function Notice({ type = 'error', children }) {
  if (!children) return null;
  const isError = type === 'error';
  const Icon = isError ? AlertCircle : CheckCircle2;
  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2 rounded-xl px-3.5 py-2.5 text-sm ${
        isError ? 'bg-rose-50 text-rose-800' : 'bg-emerald-50 text-emerald-800'
      }`}
    >
      <Icon className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
      <span>{children}</span>
    </div>
  );
}
