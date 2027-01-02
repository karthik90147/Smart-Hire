// MAIN AGENDA: one place for everything the frontend knows about application statuses.
//   - STATUS_STYLE : the badge colours for each status (Tailwind classes)
//   - TRANSITIONS  : which status changes the recruiter is offered as buttons
//   - pretty()     : "under_review" -> "under review"
//
// TRANSITIONS is an exact copy of the TRANSITIONS map in Backend/models/Application.js.
// The server is the real judge (it refuses invalid moves); this copy only decides which
// buttons the recruiter sees.

// Colour follows the meaning of the stage: grey = new, blue = being looked at,
// green = moving forward, lavender = interview stage, orange = stopped.
export const STATUS_STYLE = {
  applied: 'bg-slate-100 text-slate-700 ring-slate-200',
  under_review: 'bg-brand-50 text-brand-700 ring-brand-100',
  shortlisted: 'bg-mint-50 text-mint-700 ring-mint-100',
  interview_scheduled: 'bg-ai-50 text-ai-700 ring-ai-100',
  interview_completed: 'bg-brand-50 text-brand-700 ring-brand-100',
  selected: 'bg-mint-100 text-mint-700 ring-mint-100',
  rejected: 'bg-peach-50 text-peach-700 ring-peach-100',
};

export const TRANSITIONS = {
  applied: ['under_review', 'rejected'],
  under_review: ['shortlisted', 'rejected'],
  shortlisted: ['interview_scheduled', 'rejected'],
  interview_scheduled: ['interview_completed', 'rejected'],
  interview_completed: ['selected', 'rejected'],
  selected: [],
  rejected: [],
};

export const pretty = (s = '') => String(s).replace(/_/g, ' ');
