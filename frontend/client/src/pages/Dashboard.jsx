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
// Chart colour: one hue (blue) because each chart shows ONE measure. Colour is not carrying
// any extra meaning, the labels and numbers are.

import { useEffect, useState } from 'react';
import {
  Bar, BarChart, CartesianGrid, LabelList, Line, LineChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import api from '../services/api';
import Notice from '../components/Notice';
import { normalizeDashboard } from '../utils/normalize';
import { pretty } from '../constants/status';

const BLUE = '#257de0';
const INK = '#191919';
const MUTED = '#666666';
const GRID = '#e5e7eb';

const tooltipStyle = {
  background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 8, fontSize: 12, color: INK,
};
const shorten = (s) => (String(s).length > 22 ? `${String(s).slice(0, 21)}…` : s);

// A white card with a title, the chart, and the same data as a table underneath.
function ChartCard({ title, valueLabel, rows, children }) {
  return (
    <section className="rounded-xl border border-slate-200 bg-white p-4">
      <h2 className="mb-2 font-semibold">{title}</h2>
      {rows.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">No data yet.</p>
      ) : (
        <>
          {children}
          <details className="mt-2 text-sm">
            <summary className="cursor-pointer text-xs text-slate-500">View as table</summary>
            <table className="mt-2 w-full text-left">
              <thead>
                <tr className="text-xs text-slate-500"><th className="py-1">Name</th><th className="py-1">{valueLabel}</th></tr>
              </thead>
              <tbody>
                {rows.map((r) => (
                  <tr key={r.label} className="border-t border-slate-100">
                    <td className="py-1">{r.label}</td><td className="py-1">{r.value}</td>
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
        <Tooltip cursor={{ fill: '#f1f5f9' }} contentStyle={tooltipStyle} formatter={(v) => [v, valueLabel]} />
        <Bar dataKey="value" fill={BLUE} radius={[0, 4, 4, 0]} barSize={18}>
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

  if (loading) return <p>Loading dashboard...</p>;
  if (!data) return <Notice>{error || 'No data'}</Notice>;

  const view = normalizeDashboard(data);

  if (!view.recognized) {
    return (
      <div className="space-y-3">
        <Notice>The dashboard data came back in a shape this page does not know yet. Raw data:</Notice>
        <pre className="overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">{JSON.stringify(data, null, 2)}</pre>
      </div>
    );
  }

  // Status names look nicer without underscores, and the chart keeps the hiring order the server sent.
  const statusRows = view.byStatus.map((r) => ({ ...r, label: pretty(r.label) }));

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-semibold">Dashboard</h1>

      {view.totals.length > 0 && (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {view.totals.map((t) => (
            <div key={t.label} className="rounded-xl border border-slate-200 bg-white p-4">
              <p className="text-2xl font-bold">{t.value}</p>
              <p className="text-xs text-slate-500">{t.label}</p>
            </div>
          ))}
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
              type="monotone" dataKey="value" stroke={BLUE} strokeWidth={2}
              dot={{ r: 4, fill: BLUE, stroke: '#ffffff', strokeWidth: 2 }} activeDot={{ r: 6 }}
            />
          </LineChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}
