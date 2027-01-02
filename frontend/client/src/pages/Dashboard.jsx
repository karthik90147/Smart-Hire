// MAIN AGENDA: the recruiter's hiring dashboard. One screen that answers "how is hiring going?":
//   - five KPI tiles (applications, jobs, shortlisted, rejected, interviews done)
//   - Applications over time   (area chart, one point per month)
//   - Where applicants are now (donut: in review / interview stage / selected / rejected)
//   - Applications by job      (bars: which roles attract people)
//   - Hiring funnel            (how many reach each stage)
// Under every chart there is a one-sentence "insight". These sentences are written by our own
// code from the real numbers (no AI, so they can never be invented). Each chart also has a
// "View as table" section with the exact values, for screen-reader users.
//
// Backend call used:  GET /api/analytics/dashboard   (recruiter only; counts only YOUR jobs)

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, LabelList, Pie, PieChart,
  ResponsiveContainer, Tooltip, XAxis, YAxis,
} from 'recharts';
import { Briefcase, MessageSquareText, Plus, UserCheck, UserX, Users } from 'lucide-react';
import api from '../services/api';
import Notice from '../components/Notice';
import { EmptyState, InsightNote, KpiTile, PageHeader, Spinner } from '../components/ui';
import { normalizeDashboard } from '../utils/normalize';

// Chart colours (the four from the design). Each chart shows ONE measure, or groups that are also
// named in a legend with numbers, so colour is never the only signal.
const BLUE = '#2a6fdb';
const LAVENDER = '#d77be0';
const GREEN = '#43b86a';
const ORANGE = '#f08a4b';
const INK = '#0f1b33';
const MUTED = '#5d6b82';
const GRID = '#e3e9f3';

const tooltipStyle = {
  background: '#ffffff', border: '1px solid #e3e9f3', borderRadius: 16, fontSize: 12, color: INK,
  boxShadow: '0 10px 34px rgb(15 27 51 / 0.14)',
};
const shorten = (s) => (String(s).length > 22 ? `${String(s).slice(0, 21)}…` : s);
const pct = (part, whole) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const monthName = (ym) => {
  const [y, m] = String(ym).split('-').map(Number);
  if (!y || !m) return String(ym);
  return new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'short', year: 'numeric' });
};
const monthShort = (ym) => {
  const [y, m] = String(ym).split('-').map(Number);
  return y && m ? new Date(y, m - 1, 1).toLocaleDateString(undefined, { month: 'short' }) : String(ym);
};

function ChartCard({ title, subtitle, valueLabel, rows, className = '', children, insight }) {
  return (
    <section className={`card p-6 ${className}`}>
      <h2 className="text-lg font-semibold">{title}</h2>
      {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
      <div className="mt-4">
        {rows.length === 0 ? <p className="py-10 text-center text-sm text-muted">No data yet.</p> : children}
      </div>
      <InsightNote>{insight}</InsightNote>
      {rows.length > 0 && (
        <details className="mt-3 text-sm">
          <summary className="cursor-pointer text-xs font-medium text-muted hover:text-ink">View as table</summary>
          <table className="mt-2 w-full text-left">
            <thead><tr className="text-xs text-muted"><th className="py-1 font-medium">Name</th><th className="py-1 font-medium">{valueLabel}</th></tr></thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.label} className="border-t border-line"><td className="py-1.5">{r.label}</td><td className="py-1.5 font-semibold">{r.value}</td></tr>
              ))}
            </tbody>
          </table>
        </details>
      )}
    </section>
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
        <pre className="overflow-auto rounded-2xl bg-slate-900 p-4 text-xs text-slate-100">{JSON.stringify(data, null, 2)}</pre>
      </div>
    );
  }

  const totals = data.totals ?? {};
  const by = data.byStatus ?? {};
  const n = (k) => Number(by[k]) || 0;
  const totalApps = Number(totals.applications) || view.byStatus.reduce((s, r) => s + r.value, 0);

  // ----- group the seven statuses into four easy-to-read stages -----
  const interviewStage = n('shortlisted') + n('interview_scheduled') + n('interview_completed');
  const stages = [
    { label: 'In review', value: totalApps - interviewStage - n('selected') - n('rejected'), color: BLUE },
    { label: 'Interview stage', value: interviewStage, color: LAVENDER },
    { label: 'Selected', value: n('selected'), color: GREEN },
    { label: 'Rejected', value: n('rejected'), color: ORANGE },
  ].map((s) => ({ ...s, value: Math.max(0, s.value) }));

  // ----- funnel: people currently at or past each stage -----
  const reachedShortlist = interviewStage + n('selected');
  const interviewed = n('interview_completed') + n('selected');
  const funnel = [
    { label: 'Applied', value: totalApps },
    { label: 'Reached shortlist', value: reachedShortlist },
    { label: 'Interviewed', value: interviewed },
    { label: 'Selected', value: n('selected') },
  ];

  // ----- pills and insights, all computed from the numbers -----
  const months = view.perMonth;
  const last = months[months.length - 1];
  const prev = months[months.length - 2];
  const monthPill = last && prev && prev.value > 0
    ? `${last.value >= prev.value ? '+' : ''}${Math.round(((last.value - prev.value) / prev.value) * 100)}% vs ${monthShort(prev.label)}`
    : last ? `${last.value} in ${monthName(last.label)}` : undefined;
  const peak = months.reduce((best, m) => (!best || m.value > best.value ? m : best), null);
  const topJob = view.perJob.reduce((best, j) => (!best || j.value > best.value ? j : best), null);
  const stillInReview = stages[0].value;

  const timeInsight = peak
    ? `Applications peaked in ${monthName(peak.label)} with ${peak.value}${last && last.label !== peak.label ? `. The latest month, ${monthName(last.label)}, has ${last.value}.` : '.'}`
    : '';
  const stageInsight = totalApps
    ? `${pct(stillInReview, totalApps)}% of applicants (${stillInReview}) are still waiting for a first decision.`
    : '';
  const jobInsight = topJob && totalApps
    ? `${topJob.label} attracts the most applicants: ${topJob.value} of ${totalApps} (${pct(topJob.value, totalApps)}%).`
    : '';
  const funnelInsight = totalApps
    ? `${pct(reachedShortlist, totalApps)}% of applicants reached the shortlist or further. Counts show where people are now, so people rejected later are not in the later steps.`
    : '';

  const timeRows = months.map((m) => ({ ...m, name: monthShort(m.label), full: monthName(m.label) }));
  const stageRows = stages.filter((s) => s.value > 0);

  if (totalApps === 0 && view.perJob.length === 0) {
    return (
      <div>
        <PageHeader title="Hiring dashboard" subtitle="How your jobs and applicants are doing." />
        <EmptyState icon={Briefcase} title="Nothing to show yet" action={<Link to="/recruiter" className="btn btn-primary btn-sm">Post a job</Link>}>
          Post a job. Once candidates apply, your numbers and charts appear here.
        </EmptyState>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title="Hiring dashboard"
        subtitle="How your jobs and applicants are doing. Numbers cover your own jobs only."
        action={<Link to="/recruiter" className="btn btn-primary"><Plus className="h-4 w-4" aria-hidden="true" /> Post a job</Link>}
      />

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <KpiTile icon={Users} label="Applications" value={totalApps} pill={monthPill} tone="blue" />
        <KpiTile icon={Briefcase} label="Jobs posted" value={totals.jobs ?? view.perJob.length} tone="lavender" />
        <KpiTile icon={UserCheck} label="Shortlisted" value={totals.shortlisted ?? n('shortlisted')} pill={totalApps ? `${pct(totals.shortlisted ?? n('shortlisted'), totalApps)}% of total` : undefined} tone="green" />
        <KpiTile icon={UserX} label="Rejected" value={totals.rejected ?? n('rejected')} pill={totalApps ? `${pct(totals.rejected ?? n('rejected'), totalApps)}% of total` : undefined} tone="orange" />
        <KpiTile icon={MessageSquareText} label="Interviews completed" value={totals.interviewsCompleted ?? n('interview_completed')} tone="lavender" />
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <ChartCard className="lg:col-span-3" title="Applications over time" subtitle="New applications each month" valueLabel="Applications" rows={timeRows.map((m) => ({ label: m.full, value: m.value }))} insight={timeInsight}>
          <ResponsiveContainer width="100%" height={320}>
            <AreaChart data={timeRows} margin={{ top: 8, right: 16, bottom: 0, left: -16 }}>
              <defs>
                <linearGradient id="areaFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={BLUE} stopOpacity={0.22} />
                  <stop offset="100%" stopColor={BLUE} stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid vertical={false} stroke={GRID} />
              <XAxis dataKey="name" tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={tooltipStyle} labelFormatter={(_, p) => p?.[0]?.payload?.full} formatter={(v) => [v, 'Applications']} />
              <Area type="monotone" dataKey="value" stroke={BLUE} strokeWidth={2} fill="url(#areaFill)"
                dot={{ r: 4, fill: BLUE, stroke: '#ffffff', strokeWidth: 2 }} activeDot={{ r: 6 }} />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard className="lg:col-span-2" title="Where applicants are now" subtitle="Every application, by stage" valueLabel="Applications" rows={stageRows} insight={stageInsight}>
          <div className="relative mx-auto h-[200px] w-[200px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stageRows} dataKey="value" nameKey="label" innerRadius={62} outerRadius={92} paddingAngle={3} stroke="none" cornerRadius={6}>
                  {stageRows.map((s) => <Cell key={s.label} fill={s.color} />)}
                </Pie>
                <Tooltip contentStyle={tooltipStyle} formatter={(v, name) => [v, name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 grid place-items-center text-center">
              <div><p className="text-3xl font-semibold leading-none">{totalApps}</p><p className="mt-1 text-xs text-muted">applications</p></div>
            </div>
          </div>
          <ul className="mt-4 space-y-2 text-sm">
            {stages.map((s) => (
              <li key={s.label} className="flex items-center gap-2">
                <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: s.color }} aria-hidden="true" />
                <span className="font-semibold">{pct(s.value, totalApps)}%</span>
                <span className="text-muted">{s.label} ({s.value})</span>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Applications by job" subtitle="Which roles attract people" valueLabel="Applications" rows={view.perJob} insight={jobInsight}>
          <ResponsiveContainer width="100%" height={Math.max(160, view.perJob.length * 44 + 30)}>
            <BarChart data={view.perJob} layout="vertical" margin={{ top: 4, right: 32, bottom: 4, left: 8 }}>
              <CartesianGrid horizontal={false} stroke={GRID} />
              <XAxis type="number" allowDecimals={false} tick={{ fill: MUTED, fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis type="category" dataKey="label" width={165} tick={{ fill: INK, fontSize: 12 }} tickFormatter={shorten} axisLine={false} tickLine={false} />
              <Tooltip cursor={{ fill: '#f1f5fb' }} contentStyle={tooltipStyle} formatter={(v) => [v, 'Applications']} />
              <Bar dataKey="value" fill={BLUE} radius={[0, 8, 8, 0]} barSize={20}>
                <LabelList dataKey="value" position="right" fill={INK} fontSize={12} />
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard title="Hiring funnel" subtitle="How many people reach each step" valueLabel="People" rows={funnel} insight={funnelInsight}>
          <ul className="space-y-4">
            {funnel.map((f, i) => (
              <li key={f.label}>
                <div className="mb-1.5 flex items-baseline justify-between text-sm">
                  <span className="font-medium">{f.label}</span>
                  <span><span className="font-semibold">{f.value}</span>{i > 0 && totalApps > 0 && <span className="ml-1.5 text-xs text-muted">{pct(f.value, totalApps)}%</span>}</span>
                </div>
                <div className="h-3 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${f.label}: ${f.value}`}>
                  <div className="h-full rounded-full" style={{ width: `${pct(f.value, totalApps)}%`, background: BLUE, opacity: 1 - i * 0.18 }} />
                </div>
              </li>
            ))}
          </ul>
        </ChartCard>
      </div>
    </div>
  );
}
