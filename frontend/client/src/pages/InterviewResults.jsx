// MAIN AGENDA: the page at /interview/:id/results. It behaves differently per role,
// because your backend only lets RECRUITERS read AI scores:
//
//   candidate -> a simple "Thank you, your answers were submitted" page (no API call).
//                Candidates never see the AI scores; a human reviews them first.
//   recruiter -> the full review: (1) final report (overall score, summary, strengths,
//                improvements) and (2) each question with the answer and the AI's five scores.
//
// Backend calls used (recruiter only):
//   GET  /api/interviews/:id/results   { status, report, answers: [...] }
//   POST /api/interviews/:id/report    ask the AI to write the final report (when it is missing)
//
// The server decides who may see an interview (404/403 for strangers). This page only
// displays what the server returns. The AI scores are a suggestion for people, not a verdict.

import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ArrowLeft, Check, CheckCircle2, Printer, Sparkles, TrendingUp } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/Notice';
import { ScoreRing, Spinner } from '../components/ui';
import { normalizeResults } from '../utils/normalize';
import { pretty } from '../constants/status';

const CRITERIA = [
  ['relevance', 'Relevance'],
  ['correctness', 'Correctness'],
  ['explanation', 'Explanation'],
  ['problemSolving', 'Problem solving'],
  ['clarity', 'Clarity'],
];

// One thin bar for a 0-10 score. The number is always written, so colour is never the only signal.
function ScoreBar({ label, value }) {
  const n = Number(value);
  const valid = Number.isFinite(n);
  const width = valid ? Math.min(10, Math.max(0, n)) * 10 : 0;
  return (
    <div>
      <div className="flex justify-between text-xs">
        <span className="text-muted">{label}</span>
        <span className="font-semibold">{valid ? `${n}/10` : '-'}</span>
      </div>
      <div className="mt-1 h-1.5 rounded-full bg-slate-200">
        <div className="h-1.5 rounded-full bg-brand-600" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
}

function overallCaption(score) {
  const n = Number(score);
  if (!Number.isFinite(n)) return '';
  if (n >= 70) return 'Strong interview';
  if (n >= 40) return 'Mixed interview';
  return 'Weak interview';
}

export default function InterviewResults() {
  const { id } = useParams();
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reporting, setReporting] = useState(false);

  async function load() {
    try {
      const res = await api.get(`/interviews/${id}/results`);
      setData(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Could not load the results');
    } finally {
      setLoading(false);
    }
  }

  const isRecruiter = user?.role === 'recruiter';

  // Only recruiters may call the results route, so candidates skip the request entirely.
  useEffect(() => {
    if (isRecruiter) load();
    else setLoading(false);
  }, [id, isRecruiter]);

  async function generateReport() {
    setReporting(true);
    setError('');
    try {
      await api.post(`/interviews/${id}/report`);
      await load();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate the report. Please try again.');
    } finally {
      setReporting(false);
    }
  }

  const backTo = isRecruiter ? '/recruiter' : '/candidate';

  // Candidate view: confirmation only. The AI scores stay with the recruiter, who decides.
  if (!isRecruiter) {
    return (
      <div className="card mx-auto max-w-xl space-y-4 p-8 text-center">
        <span className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-emerald-50 text-emerald-600">
          <CheckCircle2 className="h-7 w-7" aria-hidden="true" />
        </span>
        <h1 className="text-2xl font-bold">Thank you!</h1>
        <p className="mx-auto max-w-sm text-sm leading-relaxed text-muted">
          Your interview answers have been submitted. The recruiter will review them and get back to you.
          You can follow your application status on your page.
        </p>
        <Link to="/candidate" className="btn btn-primary">Back to my page</Link>
      </div>
    );
  }

  if (loading) return <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div>;

  if (!data) {
    return (
      <div className="space-y-3">
        <Notice>{error || 'No results found.'}</Notice>
        <Link to={backTo} className="link text-sm">Back</Link>
      </div>
    );
  }

  const view = normalizeResults(data);

  // If our page does not understand the server's JSON, show it raw instead of a blank page.
  if (!view.recognized) {
    return (
      <div className="space-y-3">
        <Link to={backTo} className="link text-sm">Back</Link>
        <Notice>The results came back in a shape this page does not know yet. Raw data:</Notice>
        <pre className="overflow-auto rounded-xl bg-slate-900 p-4 text-xs text-slate-100">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    );
  }

  const completed = view.status === 'completed';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Link to={backTo} className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-ink">
          <ArrowLeft className="h-4 w-4" aria-hidden="true" /> Back
        </Link>
        <button onClick={() => window.print()} className="btn btn-secondary btn-sm print:hidden">
          <Printer className="h-3.5 w-3.5" aria-hidden="true" /> Print
        </button>
      </div>

      <div>
        <h1 className="text-2xl font-bold sm:text-3xl">Interview results</h1>
        <p className="mt-1 text-sm capitalize text-muted">Status: {pretty(view.status ?? 'unknown')}</p>
      </div>

      <Notice>{error}</Notice>

      {/* ------------------------------ final report ------------------------------ */}
      <section className="card p-6">
        <h2 className="mb-4 flex items-center gap-2 text-lg font-bold">
          <Sparkles className="h-4 w-4 text-ai-600" aria-hidden="true" /> Overall report
        </h2>

        {view.report ? (
          <div className="space-y-5">
            <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
              {view.report.overallScore != null && (
                <ScoreRing value={view.report.overallScore} caption={overallCaption(view.report.overallScore)} size={112} />
              )}
              <p className="flex-1 leading-relaxed">{view.report.summary}</p>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl bg-emerald-50/70 p-4">
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-emerald-800">
                  <Check className="h-4 w-4" aria-hidden="true" /> Strengths
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {view.report.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  {view.report.strengths.length === 0 && <li className="text-muted">None listed</li>}
                </ul>
              </div>
              <div className="rounded-xl bg-amber-50/70 p-4">
                <h3 className="mb-2 flex items-center gap-1.5 text-sm font-bold text-amber-800">
                  <TrendingUp className="h-4 w-4" aria-hidden="true" /> Areas to improve
                </h3>
                <ul className="space-y-1.5 text-sm">
                  {view.report.improvements.map((s, i) => <li key={i}>{s}</li>)}
                  {view.report.improvements.length === 0 && <li className="text-muted">None listed</li>}
                </ul>
              </div>
            </div>
          </div>
        ) : completed ? (
          <div className="space-y-3">
            <p className="text-sm text-muted">The interview is finished, but the written report has not been created yet.</p>
            <button onClick={generateReport} disabled={reporting} className="btn btn-ai">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              {reporting ? 'Writing the report (10-20 s)...' : 'Generate report'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-muted">The report appears after all questions are answered.</p>
        )}

        <p className="mt-5 border-t border-line pt-3 text-xs text-muted">
          Scores are produced by AI from the typed answers only. They can be wrong and are meant to help a
          person decide, not to decide for them.
        </p>
      </section>

      {/* ------------------------------ per question ------------------------------ */}
      <section className="space-y-4">
        <h2 className="text-lg font-bold">Question by question</h2>

        {view.items.length === 0 && <p className="text-sm text-muted">No answers yet.</p>}

        <ol className="space-y-4">
          {view.items.map((it) => {
            const ev = it.evaluation;
            const scored = ev && CRITERIA.some(([key]) => Number.isFinite(Number(ev[key])));
            return (
              <li key={it.id} className="card space-y-4 p-6">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-semibold text-muted">Question {it.order}</span>
                  {it.type && <span className="chip-neutral capitalize">{it.type}</span>}
                </div>

                <p className="text-lg font-bold leading-snug">{it.question}</p>

                <div className="rounded-xl bg-slate-50 p-4">
                  <p className="mb-1 text-xs font-semibold text-muted">Candidate's answer</p>
                  <p className="whitespace-pre-wrap text-sm leading-relaxed">{it.answer || 'Not answered yet.'}</p>
                </div>

                {scored ? (
                  <div className="space-y-4 rounded-xl border border-ai-100 bg-ai-50 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold text-ai-700">
                      <Sparkles className="h-3.5 w-3.5" aria-hidden="true" /> AI evaluation
                    </p>
                    <div className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
                      {CRITERIA.map(([key, label]) => <ScoreBar key={key} label={label} value={ev[key]} />)}
                    </div>
                    {ev.feedback && <p className="text-sm"><span className="font-semibold">Feedback: </span>{ev.feedback}</p>}
                    {ev.suggestions && (
                      <p className="text-sm">
                        <span className="font-semibold">Suggestions: </span>
                        {Array.isArray(ev.suggestions) ? ev.suggestions.join(' ') : ev.suggestions}
                      </p>
                    )}
                  </div>
                ) : (
                  it.answer && (
                    <p className="text-sm text-muted">
                      {it.evaluationStatus === 'failed'
                        ? 'AI scoring was not available for this answer.'
                        : 'This answer has not been scored yet.'}
                    </p>
                  )
                )}
              </li>
            );
          })}
        </ol>
      </section>
    </div>
  );
}
