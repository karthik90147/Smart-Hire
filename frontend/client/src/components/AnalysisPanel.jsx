// MAIN AGENDA: the AI resume analysis for ONE applicant, shown inside the applicant's card.
// Before it runs: a violet bar with one button. After it runs: a score ring, a short summary,
// strengths, and the skills the job needs but the resume does not show.
//
// The analysis starts only when the recruiter clicks (never automatically), so the free AI quota
// is not used up by just opening a page. The result is saved on the server, so clicking again
// later is instant; "Re-run" forces a fresh analysis.
//
// Backend call: POST /api/analyses/application/:applicationId  (add ?refresh=true to re-run)

import { useState } from 'react';
import { Check, RefreshCw, Sparkles } from 'lucide-react';
import api from '../services/api';
import { ScoreRing, matchCaption } from './ui';

export default function AnalysisPanel({ applicationId }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function run(refresh = false) {
    setLoading(true);
    setError('');
    try {
      const url = `/analyses/application/${applicationId}${refresh ? '?refresh=true' : ''}`;
      const res = await api.post(url);
      setAnalysis(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Analysis failed. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (!analysis) {
    return (
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-ai-50 px-4 py-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-4 w-4 text-ai-600" aria-hidden="true" />
          <p className="text-sm font-medium">
            {loading ? 'Reading the resume. This can take 10 to 20 seconds.' : 'See how this resume fits the job.'}
          </p>
        </div>
        <button onClick={() => run(false)} disabled={loading} className="btn btn-ai btn-sm">
          {loading ? 'Analyzing...' : 'Analyze resume with AI'}
        </button>
        {error && <p role="alert" className="w-full text-sm text-rose-700">{error}</p>}
      </div>
    );
  }

  const missing = analysis.missingSkills || [];

  return (
    <div className="mt-4 rounded-xl border border-ai-100 bg-ai-50 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="flex items-center gap-1.5 text-sm font-bold text-ai-700">
          <Sparkles className="h-4 w-4" aria-hidden="true" /> AI resume analysis
        </p>
        <button onClick={() => run(true)} disabled={loading} className="inline-flex items-center gap-1 text-xs font-semibold text-ai-700 hover:underline disabled:opacity-50">
          <RefreshCw className={`h-3 w-3 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
          {loading ? 'Re-running...' : 'Re-run'}
        </button>
      </div>

      <div className="mt-3 flex flex-col gap-5 sm:flex-row">
        <ScoreRing value={analysis.matchScore} caption={matchCaption(analysis.matchScore)} size={92} />

        <div className="min-w-0 flex-1 space-y-4 text-sm">
          <p className="leading-relaxed">{analysis.summary}</p>

          <div>
            <h3 className="mb-1.5 font-bold">Strengths</h3>
            <ul className="space-y-1">
              {(analysis.strengths || []).map((strength, index) => (
                <li key={index} className="flex items-start gap-2">
                  <Check className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" aria-hidden="true" />
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <h3 className="mb-1.5 font-bold">Missing skills</h3>
            {missing.length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {missing.map((skill, index) => (
                  <span key={index} className="rounded-lg bg-rose-50 px-2.5 py-1 text-xs font-medium text-rose-700 ring-1 ring-inset ring-rose-200">{skill}</span>
                ))}
              </div>
            ) : (
              <p className="text-muted">None found</p>
            )}
          </div>
        </div>
      </div>

      {error && <p role="alert" className="mt-3 text-sm text-rose-700">{error}</p>}

      <p className="mt-4 border-t border-ai-100 pt-3 text-xs text-muted">
        AI suggestion based only on the resume text. It can be wrong. The hiring decision is yours.
      </p>
    </div>
  );
}
