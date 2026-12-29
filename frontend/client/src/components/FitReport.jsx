// MAIN AGENDA: show the result of "How well does my resume fit this job?".
//   score ring + summary, skills you have, skills to learn, resume tips, and a learning plan
//   (one expandable card per missing skill, with where to learn it).
//
// Props: result (the `result` object from POST /api/resume-checks/job-fit), compact (hide the
// learning plan details on the job page; they live on the profile)

import { CheckCircle2, CircleDashed, Lightbulb } from 'lucide-react';
import { ScoreRing, matchCaption } from './ui';
import LearningPlan from './LearningPlan';

export default function FitReport({ result, compact = false }) {
  if (!result) return null;
  const plan = result.learningPlan || [];

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-5">
        <ScoreRing value={result.matchScore} caption={matchCaption(result.matchScore)} size={92} />
        <p className="min-w-[14rem] flex-1 text-sm">{result.summary}</p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden="true" /> Skills you already show</p>
          {result.matchingSkills?.length
            ? <div className="flex flex-wrap gap-1.5">{result.matchingSkills.map((s) => <span key={s} className="chip bg-emerald-50 text-emerald-800">{s}</span>)}</div>
            : <p className="text-sm text-muted">None of the required skills were found yet.</p>}
        </div>
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><CircleDashed className="h-4 w-4 text-amber-600" aria-hidden="true" /> Skills to learn</p>
          {result.missingSkills?.length
            ? <div className="flex flex-wrap gap-1.5">{result.missingSkills.map((s) => <span key={s} className="chip bg-amber-50 text-amber-800">{s}</span>)}</div>
            : <p className="text-sm text-muted">Nothing missing. Nice.</p>}
        </div>
      </div>

      {result.resumeTips?.length > 0 && (
        <div>
          <p className="mb-2 flex items-center gap-1.5 text-sm font-semibold"><Lightbulb className="h-4 w-4 text-ai-600" aria-hidden="true" /> Improve your resume for this job</p>
          <ul className="list-disc space-y-1 pl-5 text-sm marker:text-muted">{result.resumeTips.map((t, i) => <li key={i}>{t}</li>)}</ul>
        </div>
      )}

      {!compact && plan.length > 0 && (
        <div>
          <p className="mb-2 text-sm font-semibold">Learning plan</p>
          <div className="space-y-2">
            {plan.map((item) => (
              <details key={item.skill} className="rounded-xl border border-line bg-white px-4 py-3">
                <summary className="cursor-pointer font-semibold">{item.skill}</summary>
                <div className="mt-3"><LearningPlan skill={item.skill} plan={item} /></div>
              </details>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
