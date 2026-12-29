// MAIN AGENDA: show how to learn ONE skill: why it matters, steps, time, a practice idea,
// and links to places to learn it. Used inside FitReport (job page / resume tools) and on the
// Learning plan tab of the profile.
//
// Props: skill (text), plan (the AI's item for that skill, may be empty), jobs (job titles that need it)

import { ArrowUpRight, Clock, Hammer } from 'lucide-react';
import { resourcesFor } from '../utils/learning';

export default function LearningPlan({ skill, plan, jobs }) {
  const resources = resourcesFor(skill);
  const steps = plan?.steps || [];

  return (
    <div className="space-y-3 text-sm">
      {jobs?.length > 0 && (
        <p className="text-muted">Needed for: <span className="font-medium text-ink">{jobs.join(', ')}</span></p>
      )}
      {plan?.whyItMatters && <p>{plan.whyItMatters}</p>}

      {steps.length > 0 && (
        <ol className="list-decimal space-y-1 pl-5 marker:text-muted">
          {steps.map((s, i) => <li key={i}>{s}</li>)}
        </ol>
      )}

      {(plan?.timeEstimate || plan?.practiceIdea) && (
        <div className="space-y-1.5 rounded-xl bg-slate-50 px-3.5 py-3">
          {plan.timeEstimate && (
            <p className="flex items-start gap-2"><Clock className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" /> <span><span className="font-medium">Time:</span> {plan.timeEstimate}</span></p>
          )}
          {plan.practiceIdea && (
            <p className="flex items-start gap-2"><Hammer className="mt-0.5 h-4 w-4 shrink-0 text-muted" aria-hidden="true" /> <span><span className="font-medium">Practise by:</span> {plan.practiceIdea}</span></p>
          )}
        </div>
      )}

      <div>
        <p className="mb-1.5 font-semibold">Where to learn</p>
        <ul className="space-y-1">
          {resources.map((r) => (
            <li key={r.url}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-brand-600 hover:underline">
                {r.label}
                <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                {r.kind === 'official' && <span className="chip ml-1">Official</span>}
              </a>
            </li>
          ))}
        </ul>
        <p className="mt-2 text-xs text-muted">Search links open a results page for you to choose from. Check any course before you pay for it.</p>
      </div>
    </div>
  );
}
