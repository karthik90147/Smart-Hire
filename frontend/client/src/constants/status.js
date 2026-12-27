// MAIN AGENDA: one place for everything the frontend knows about application statuses.
//   - STATUS_STYLE : the badge colours for each status (Tailwind classes)
//   - TRANSITIONS  : which status changes the recruiter is offered as buttons
//   - pretty()     : "under_review" -> "under review"
//
// TRANSITIONS is an exact copy of the TRANSITIONS map in Backend/models/Application.js.
// The server is the real judge (it refuses invalid moves); this copy only decides which
// buttons the recruiter sees.

// Colour follows the meaning of the stage: grey = new, blue = being looked at,
// green = moving forward, violet = interview stage, red = stopped.
export const STATUS_STYLE = {
  applied: 'bg-slate-100 text-slate-700 ring-slate-200',
  under_review: 'bg-sky-50 text-sky-700 ring-sky-200',
  shortlisted: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  interview_scheduled: 'bg-violet-50 text-violet-700 ring-violet-200',
  interview_completed: 'bg-indigo-50 text-indigo-700 ring-indigo-200',
  selected: 'bg-green-100 text-green-800 ring-green-300',
  rejected: 'bg-rose-50 text-rose-700 ring-rose-200',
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
