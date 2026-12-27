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
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/Notice';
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
      <div className="flex justify-between text-xs text-slate-600">
        <span>{label}</span>
        <span>{valid ? `${n}/10` : '-'}</span>
      </div>
      <div className="mt-1 h-1.5 rounded bg-slate-200">
        <div className="h-1.5 rounded bg-[#257de0]" style={{ width: `${width}%` }} />
      </div>
    </div>
  );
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
      <div className="mx-auto max-w-xl space-y-3 rounded-xl border border-slate-200 bg-white p-6 text-center">
        <h1 className="text-xl font-semibold">Thank you!</h1>
        <p className="text-sm text-slate-600">
          Your interview answers have been submitted. The recruiter will review them and get back to you.
          You can follow your application status on your page.
        </p>
        <Link to="/candidate" className="inline-block rounded bg-indigo-600 px-4 py-2 text-sm text-white">
          Back to my page
        </Link>
      </div>
    );
  }

  if (loading) return <p>Loading results...</p>;

  if (!data) {
    return (
      <div className="space-y-3">
        <Notice>{error || 'No results found.'}</Notice>
        <Link to={backTo} className="text-sm text-indigo-600">← Back</Link>
      </div>
    );
  }

  const view = normalizeResults(data);

  // If our page does not understand the server's JSON, show it raw instead of a blank page.
  if (!view.recognized) {
    return (
      <div className="space-y-3">
        <Link to={backTo} className="text-sm text-indigo-600">← Back</Link>
        <Notice>The results came back in a shape this page does not know yet. Raw data:</Notice>
        <pre className="overflow-auto rounded bg-slate-900 p-3 text-xs text-slate-100">
          {JSON.stringify(data, null, 2)}
        </pre>
      </div>
    );
  }

  const completed = view.status === 'completed';

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div className="flex items-center justify-between">
        <Link to={backTo} className="text-sm text-indigo-600">← Back</Link>
        <button onClick={() => window.print()} className="rounded border border-slate-300 px-2 py-1 text-sm">
          Print
        </button>
      </div>

      <h1 className="text-xl font-semibold">
        Interview results <span className="text-sm font-normal text-slate-500">· {pretty(view.status ?? 'unknown')}</span>
      </h1>

      <Notice>{error}</Notice>

      {/* ------------------------------ final report ------------------------------ */}
      <section className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <h2 className="font-semibold">Overall report</h2>

        {view.report ? (
          <>
            {view.report.overallScore != null && (
              <p>
                Overall score: <span className="text-2xl font-bold text-[#257de0]">{view.report.overallScore}</span>
                <span className="text-slate-500"> / 100</span>
              </p>
            )}
            <p className="text-sm">{view.report.summary}</p>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <h3 className="text-sm font-medium">Strengths</h3>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                  {view.report.strengths.map((s, i) => <li key={i}>{s}</li>)}
                  {view.report.strengths.length === 0 && <li className="list-none text-slate-500">None listed</li>}
                </ul>
              </div>
              <div>
                <h3 className="text-sm font-medium">Areas to improve</h3>
                <ul className="mt-1 list-disc space-y-1 pl-5 text-sm">
                  {view.report.improvements.map((s, i) => <li key={i}>{s}</li>)}
                  {view.report.improvements.length === 0 && <li className="list-none text-slate-500">None listed</li>}
                </ul>
              </div>
            </div>
          </>
        ) : completed ? (
          <div className="space-y-2">
            <p className="text-sm text-slate-600">The interview is finished, but the written report has not been created yet.</p>
            <button
              onClick={generateReport}
              disabled={reporting}
              className="rounded bg-indigo-600 px-4 py-2 text-sm text-white disabled:opacity-50"
            >
              {reporting ? 'Writing the report (10-20 s)...' : 'Generate report'}
            </button>
          </div>
        ) : (
          <p className="text-sm text-slate-600">The report appears after all questions are answered.</p>
        )}

        <p className="border-t pt-2 text-xs text-slate-500">
          Scores are produced by AI from the typed answers only. They can be wrong and are meant to help a
          person decide, not to decide for them.
        </p>
      </section>

      {/* ------------------------------ per question ------------------------------ */}
      <section className="space-y-3">
        <h2 className="font-semibold">Question by question</h2>

        {view.items.length === 0 && <p className="text-sm text-slate-500">No answers yet.</p>}

        <ol className="space-y-4">
          {view.items.map((it) => {
            const ev = it.evaluation;
            const scored = ev && CRITERIA.some(([key]) => Number.isFinite(Number(ev[key])));
            return (
              <li key={it.id} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
                <div className="flex items-center justify-between text-xs text-slate-500">
                  <span>Question {it.order}</span>
                  {it.type && <span className="rounded bg-slate-100 px-2 py-0.5">{it.type}</span>}
                </div>

                <p className="font-medium">{it.question}</p>

                <div>
                  <p className="text-xs font-medium uppercase text-slate-400">Answer</p>
                  <p className="whitespace-pre-wrap text-sm">{it.answer || 'Not answered yet.'}</p>
                </div>

                {scored ? (
                  <div className="space-y-3 rounded-lg bg-slate-50 p-3">
                    <div className="grid gap-3 sm:grid-cols-2">
                      {CRITERIA.map(([key, label]) => <ScoreBar key={key} label={label} value={ev[key]} />)}
                    </div>
                    {ev.feedback && <p className="text-sm"><span className="font-medium">Feedback: </span>{ev.feedback}</p>}
                    {ev.suggestions && (
                      <p className="text-sm">
                        <span className="font-medium">Suggestions: </span>
                        {Array.isArray(ev.suggestions) ? ev.suggestions.join(' ') : ev.suggestions}
                      </p>
                    )}
                  </div>
                ) : (
                  it.answer && (
                    <p className="text-sm text-slate-500">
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
