// MAIN AGENDA: small reusable visual pieces used by many pages, so every page looks related.
//
//   Spinner      a turning circle for "loading"
//   PageHeader   the big title at the top of a page, with optional subtitle and a button on the right
//   EmptyState   what a list shows when it has nothing yet (and what to do next)
//   StatusBadge  the coloured pill for an application status
//   Avatar       a round badge with a person's initials
//   ScoreRing    the circular gauge for AI scores
//   KpiTile      a big number with a label, an icon and an optional small pill (dashboards)
//   InsightNote  a short sentence under a chart, written by our own code from the real numbers
//
// The CSS classes (card, btn, chip ...) come from index.css.

import { Loader2 } from 'lucide-react';
import { STATUS_STYLE, pretty } from '../constants/status';

export function Spinner({ className = 'h-5 w-5' }) {
  return <Loader2 className={`animate-spin text-brand-600 ${className}`} aria-hidden="true" />;
}

export function PageHeader({ title, subtitle, action }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
      <div>
        <h1 className="text-3xl font-semibold sm:text-4xl">{title}</h1>
        {subtitle && <p className="mt-1 max-w-xl text-sm text-muted">{subtitle}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ icon: Icon, title, children, action }) {
  return (
    <div className="rounded-2xl border border-dashed border-slate-300 bg-white/60 px-6 py-10 text-center">
      {Icon && (
        <span className="mx-auto mb-3 grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-600">
          <Icon className="h-5 w-5" aria-hidden="true" />
        </span>
      )}
      <p className="font-semibold">{title}</p>
      {children && <p className="mx-auto mt-1 max-w-sm text-sm text-muted">{children}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function StatusBadge({ status }) {
  const style = STATUS_STYLE[status] ?? 'bg-slate-100 text-slate-700 ring-slate-200';
  return (
    <span className={`inline-flex items-center whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}>
      {pretty(status)}
    </span>
  );
}

export function Avatar({ name = '?', className = 'h-10 w-10 text-sm' }) {
  const initials = String(name).trim().split(/\s+/).slice(0, 2).map((w) => w[0]?.toUpperCase()).join('') || '?';
  return (
    <span className={`grid shrink-0 place-items-center rounded-full bg-brand-100 font-bold text-brand-700 ${className}`} aria-hidden="true">
      {initials}
    </span>
  );
}

// A circle that fills in proportion to the score. The number is always written in the middle,
// and `caption` says it in words, so the colour is never the only signal.
export function ScoreRing({ value, max = 100, size = 96, caption }) {
  const n = Number(value);
  const valid = Number.isFinite(n);
  const fraction = valid ? Math.max(0, Math.min(1, n / max)) : 0;

  const stroke = 9;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const tone = fraction >= 0.7 ? '#15803d' : fraction >= 0.4 ? '#b45309' : '#be123c';

  return (
    <div className="flex flex-col items-center gap-1.5">
      <div className="relative" style={{ width: size, height: size }} role="img" aria-label={`Score ${valid ? n : 'unknown'} out of ${max}`}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e3e9f3" strokeWidth={stroke} />
          <circle
            cx={size / 2} cy={size / 2} r={radius} fill="none" stroke={tone} strokeWidth={stroke}
            strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={circumference * (1 - fraction)}
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
            style={{ transition: 'stroke-dashoffset 600ms ease' }}
          />
        </svg>
        <div className="absolute inset-0 grid place-items-center text-center">
          <div>
            <span className="block text-2xl font-bold leading-none">{valid ? n : '-'}</span>
            <span className="text-[11px] text-muted">of {max}</span>
          </div>
        </div>
      </div>
      {caption && <span className="text-xs font-semibold" style={{ color: tone }}>{caption}</span>}
    </div>
  );
}

// Words for a 0-100 match score, used next to the ring.
export function matchCaption(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return '';
  if (n >= 70) return 'Strong match';
  if (n >= 40) return 'Partial match';
  return 'Weak match';
}

// Tones for KpiTile icons and pills: the four colours of the palette.
const TONES = {
  blue: { tile: 'bg-brand-50 text-brand-700', pill: 'bg-brand-50 text-brand-700' },
  lavender: { tile: 'bg-ai-50 text-ai-700', pill: 'bg-ai-50 text-ai-700' },
  green: { tile: 'bg-mint-50 text-mint-700', pill: 'bg-mint-100 text-mint-700' },
  orange: { tile: 'bg-peach-50 text-peach-700', pill: 'bg-peach-100 text-peach-700' },
};

export function KpiTile({ icon: Icon, label, value, pill, tone = 'blue' }) {
  const t = TONES[tone] ?? TONES.blue;
  return (
    <div className="card p-5">
      <div className="flex items-start justify-between gap-2">
        <span className={`grid h-10 w-10 place-items-center rounded-2xl ${t.tile}`}>
          {Icon && <Icon className="h-5 w-5" aria-hidden="true" />}
        </span>
        {pill && <span className={`whitespace-nowrap rounded-full px-2.5 py-1 text-xs font-semibold ${t.pill}`}>{pill}</span>}
      </div>
      <p className="mt-4 text-3xl font-semibold leading-none">{value}</p>
      <p className="mt-1.5 text-sm text-muted">{label}</p>
    </div>
  );
}

export function InsightNote({ children }) {
  if (!children) return null;
  return (
    <p className="mt-4 rounded-2xl bg-slate-50 py-3 pl-4 pr-4 text-sm text-ink" style={{ borderLeft: '4px solid var(--color-brand-600)' }}>
      {children}
    </p>
  );
}
