// MAIN AGENDA: one place for everything the frontend knows about application statuses.
//   - STATUS_STYLE : Tailwind colours for each status badge
//   - TRANSITIONS  : which status changes the recruiter is offered as buttons
//   - pretty()     : "under_review" -> "under review"
//
// IMPORTANT: TRANSITIONS must be an exact copy of the TRANSITIONS map in
// server/models/Application.js. The server is the real judge (it refuses invalid moves),
// this copy only decides which buttons the recruiter sees.

export const STATUS_STYLE = {
  applied: 'bg-slate-100 text-slate-700',
  under_review: 'bg-blue-100 text-blue-700',
  shortlisted: 'bg-green-100 text-green-700',
  interview_scheduled: 'bg-purple-100 text-purple-700',
  interview_completed: 'bg-indigo-100 text-indigo-700',
  selected: 'bg-emerald-100 text-emerald-800',
  rejected: 'bg-red-100 text-red-700',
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
