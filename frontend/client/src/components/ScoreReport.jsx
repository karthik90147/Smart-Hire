// MAIN AGENDA: show the result of the general resume score (not tied to any job).
//   one big score, five section bars with a sentence each, strengths, what to improve, missing sections.
//
// Props: result (the `result` object from POST /api/resume-checks/score)
// The overall number is the plain average of the five sections (the server computes it), so it
// always agrees with the bars. The note at the bottom is honest about what is NOT measured.

import { ThumbsUp, Wrench } from 'lucide-react';
import { ScoreRing } from './ui';

function band(score) {
  if (score >= 75) return { word: 'Strong', bar: 'bg-emerald-600', text: 'text-emerald-800' };
  if (score >= 50) return { word: 'Fair', bar: 'bg-amber-500', text: 'text-amber-800' };
  return { word: 'Needs work', bar: 'bg-rose-600', text: 'text-rose-800' };
}

export default function ScoreReport({ result }) {
  if (!result) return null;
  const overall = band(result.overallScore);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-5">
        <ScoreRing value={result.overallScore} caption={overall.word} size={92} />
        <p className="min-w-[14rem] flex-1 text-sm text-muted">
          Your overall score is the average of the five areas below. Work on the lowest one first: it gives the biggest gain.
        </p>
      </div>

      <ul className="space-y-3">
        {result.sections.map((s) => {
          const b = band(s.score);
          return (
            <li key={s.key}>
              <div className="mb-1 flex items-baseline justify-between text-sm">
                <span className="font-semibold">{s.label}</span>
                <span className={`font-semibold ${b.text}`}>{s.score} · {b.word}</span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-slate-100" role="img" aria-label={`${s.label}: ${s.score} out of 100`}>
                <div className={`h-full rounded-full ${b.bar}`} style={{ width: `${s.score}%` }} />
              </div>
              {s.feedback && <p className="mt-1 text-sm text-muted">{s.feedback}</p>}
            </li>
          );
        })}
      </ul>

      <div className="grid gap-4 sm:grid-cols-2">
        {result.strengths?.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><ThumbsUp className="h-4 w-4 text-emerald-600" aria-hidden="true" /> What works</p>
            <ul className="list-disc space-y-1 pl-5 text-sm marker:text-muted">{result.strengths.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}
        {result.improvements?.length > 0 && (
          <div>
            <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><Wrench className="h-4 w-4 text-amber-600" aria-hidden="true" /> Change these next</p>
            <ul className="list-disc space-y-1 pl-5 text-sm marker:text-muted">{result.improvements.map((t, i) => <li key={i}>{t}</li>)}</ul>
          </div>
        )}
      </div>

      {result.missingSections?.length > 0 && (
        <p className="text-sm"><span className="font-semibold">Sections to add:</span> {result.missingSections.join(', ')}</p>
      )}

      <p className="text-xs text-muted">
        This reads the text of your resume only. It does not judge design or layout, and it is advice, not a hiring decision.
      </p>
    </div>
  );
}
