// MAIN AGENDA: the recruiter's overview page. It turns the numbers from the backend into
// stat cards and three charts:
//   1. Applications by status   (bar chart: how many people are at each hiring stage)
//   2. Applications per job     (bar chart: which jobs attract people)
//   3. Applications per month   (line chart: how interest changes over time)
// Under every chart a "View as table" section shows the same numbers as text, which helps
// screen-reader users and anyone who wants the exact values.
//
// Backend call used:  GET /api/analytics/dashboard   (recruiter only; counts only YOUR jobs)
//
// Chart colour: one hue (the brand indigo) because each chart shows ONE measure. Colour is not
// carrying any extra meaning; the labels and numbers are.

import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, LabelList, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { BarChart3, Briefcase, MessageSquareText, UserCheck, UserX, Users } from 'lucide-react';
import api from '../services/api';
import Notice from '../components/Notice';
import { PageHeader, Spinner } from '../components/ui';
import { normalizeDashboard } from '../utils/normalize';
import { pretty } from '../constants/status';

const BRAND = '#4f46e5';
const INK = '#16163a';
const MUTED = '#5b5e7e';
const GRID = '#e4e6f2';

const tooltipStyle = {
  background: '#ffffff', border: '1px solid #e4e6f2', borderRadius: 12, fontSize: 12, color: INK,
  boxShadow: '0 10px 34px rgb(22 22 58 / 0.14)',
};
const shorten = (s) => (String(s).length > 22 ? `${String(s).slice(0, 21)}…` : s);

// Pick an icon for a stat card from its label.
function iconFor(label) {
  const l = label.toLowerCase();
  if (l.includes('interview')) return MessageSquareText;
  if (l.includes('shortlist')) return UserCheck;
  if (l.includes('reject')) return UserX;
  if (l.includes('application')) return Users;
  if (l.includes('job')) return Briefcase;
  return BarChart3;
}

// A white card with a title, the chart, and the same data as a table underneath.
function ChartCard({ title, valueLabel, rows, children }) {
  return (
    <section className="card p-5">
      <h2 className="mb-3 font-bold">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted">No data yet.</p>
      ) : (
        <>
          {children}
          <details className="mt-3 text-sm">
            <summary className="cursor-pointer text-xs font-medium text-muted hover:text-ink">View as table</summary>
            <table className="mt-2 w-full text-left">
              <thead>
                <tr className="text-xs text-muted"><th className="py-1 font-medium">Name</th><th className="py-1 font-medium">{valueLabel}</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-t border-line">
                    <td className="py-1.5">{r.label}</td><td className="py-1.5 font-semibold">{r.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </details>
        </>
      )}
    </section>
  );
}

// Horizontal bars: best when names are long (job titles) or there are many categories.
function HorizontalBars({ rows, valueLabel }) {
  const height = Math.max(160, rows.length * 38 + 40);
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={rows} layout="vertical" margin={{ top: 4, right: 32, bottom: 4, left: 8 }}>
        <CartesianGrid horizontal={false} stroke={GRID} />
        <XAxis type="number" allowDecimals={false} tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
        <YAxis
          type="category" dataKey="label" width={150}
          tick={{ fill: INK, fontSize: 12 }} tickFormatter={shorten} axisLine={false} tickLine={false}
        />
        <Tooltip cursor={{ fill: '#f1f3fa' }} contentStyle={tooltipStyle} formatter={(v) => [v, valueLabel]} />
        <Bar dataKey="value" fill={BRAND} radius={[0, 6, 6, 0]} barSize={18}>
          <LabelList dataKey="value" position="right" fill={INK} fontSize={12} />
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/analytics/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Could not load the dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div>;
  if (!data) return <Notice>{error || 'No data'}</Notice>;

  const view = normalizeDashboard(data);

  if (!view.recognized) {
    return (
      <div className="space-y-3">
        <Notice>The dashboard data came back in a shape this page does not know yet. Raw data:</Notice>
        <pre className="overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">{JSON.stringify(data, null, 2)}</pre>
      </div>
    );
  }

  // Status names look nicer without underscores.
  const statusRows = view.byStatus.map((r) => ({ ...r, label: pretty(r.label) }));

  return (
    <div className="space-y-6">
      <PageHeader title="Dashboard" subtitle="How your jobs and applicants are doing. Numbers cover your own jobs only." />

      {view.totals.length > 0 && (
        <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
          {view.totals.map((t) => {
            const Icon = iconFor(t.label);
            return (
              <div key={t.label} className="card p-4">
                <span className="mb-3 grid h-9 w-9 place-items-center rounded-lg bg-brand-50 text-brand-600">
                  <Icon className="h-4 w-4" aria-hidden="true" />
                </span>
                <p className="text-3xl font-bold leading-none">{t.value}</p>
                <p className="mt-1.5 text-xs text-muted">{t.label}</p>
              </div>
            );
          })}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Applications by status" valueLabel="Applications" rows={statusRows}>
          <HorizontalBars rows={statusRows} valueLabel="Applications" />
        </ChartCard>

        <ChartCard title="Applications per job" valueLabel="Applications" rows={view.perJob}>
          <HorizontalBars rows={view.perJob} valueLabel="Applications" />
        </ChartCard>
      </div>

      <ChartCard title="Applications per month" valueLabel="Applications" rows={view.perMonth}>
        <ResponsiveContainer width="100%" height={260}>
          <LineChart data={view.perMonth} margin={{ top: 8, right: 24, bottom: 4, left: 0 }}>
            <CartesianGrid vertical={false} stroke={GRID} />
            <XAxis dataKey="label" tick={{ fill: MUTED, fontSize: 12 }} axisLine={{ stroke: GRID }} tickLine={false} />
            <YAxis allowDecimals={false} tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
            <Tooltip contentStyle={tooltipStyle} formatter={(v) => [v, 'Applications']} />
            <Line
              type="monotone" dataKey="value" stroke={BRAND} strokeWidth={2}
              dot={{ r: 4, fill: BRAND, stroke: '#ffffff', strokeWidth: 2 }} activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
