// MAIN AGENDA: turn the server's JSON into the simple shape our pages draw.
//
// Why this file exists: pages should not be full of `data.interview?.report ?? data.report ...`.
// Instead each page calls ONE function here, and if your backend's JSON looks a little
// different from what I expected, you fix it in ONE place (this file), not in every page.
//
//   normalizeResults(json)   -> used by InterviewResults.jsx  (GET /api/interviews/:id/results)
//   normalizeDashboard(json) -> used by Dashboard.jsx         (GET /api/analytics/dashboard)
//
// Both return `recognized: false` when the JSON has nothing we understand. The pages then
// show the raw JSON so you can see what the server really sends (and never a blank page).

const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const num = (v, fallback = 0) => (Number.isFinite(Number(v)) ? Number(v) : fallback);

/* ----------------------------- interview results ----------------------------- */

const LIST_KEYS = ['answers', 'responses', 'questions', 'results', 'items']; // your server uses `answers`

export function normalizeResults(raw) {
  const data = isObj(raw) ? raw : {};
  const interview = isObj(data.interview) ? data.interview : data;

  const status = interview.status ?? data.status ?? null;

  // The report may sit on the interview or beside it. A report counts only if it has content.
  const foundReport = [interview.report, data.report].find(
    (r) => isObj(r) && (r.summary || r.overallScore != null)
  );
  const report = foundReport
    ? {
        overallScore: foundReport.overallScore ?? null,
        summary: foundReport.summary ?? '',
        strengths: Array.isArray(foundReport.strengths) ? foundReport.strengths : [],
        improvements: Array.isArray(foundReport.improvements) ? foundReport.improvements : [],
      }
    : null;

  // Find the list of questions/answers under whichever key the server used.
  let list = [];
  for (const key of LIST_KEYS) {
    if (Array.isArray(data[key])) { list = data[key]; break; }
    if (Array.isArray(interview[key])) { list = interview[key]; break; }
  }

  const items = list
    .map((it, i) => {
      const q = isObj(it.question) ? it.question : {};
      const r = isObj(it.response) ? it.response : it; // answer may be nested under `response`
      return {
        id: it._id ?? q._id ?? i,
        order: num(q.order ?? it.order, i + 1),
        type: q.type ?? it.type ?? null,
        // Your server sends `question` as plain text; other shapes nest it as { text }.
        question: typeof it.question === 'string' ? it.question : (q.text ?? it.questionText ?? it.text ?? ''),
        answer: r.answer ?? '',
        evaluationStatus: r.evaluationStatus ?? null,
        evaluation: isObj(r.evaluation) ? r.evaluation : null,
      };
    })
    .sort((a, b) => a.order - b.order);

  return { status, report, items, recognized: items.length > 0 || status != null };
}

/* -------------------------------- dashboard --------------------------------- */

const pad = (n) => String(n).padStart(2, '0');

function pickLabel(item) {
  if (item.year != null && item.month != null) return `${item.year}-${pad(item.month)}`;
  if (isObj(item._id) && item._id.year != null && item._id.month != null) {
    return `${item._id.year}-${pad(item._id.month)}`;
  }
  const direct = item.label ?? item.title ?? item.name ?? item.status ?? item.month;
  if (direct != null) return String(direct);
  if (item._id != null && !isObj(item._id)) return String(item._id);
  return null;
}

function pickValue(item) {
  for (const key of ['count', 'applications', 'applicationCount', 'total', 'value']) {
    if (Number.isFinite(Number(item[key])) && item[key] !== null) return Number(item[key]);
  }
  for (const [k, v] of Object.entries(item)) {
    if (k !== 'year' && k !== 'month' && typeof v === 'number') return v;
  }
  return null;
}

// Accepts either an array like [{ title, count }] or an object like { applied: 3, rejected: 1 }.
function toRows(value) {
  if (Array.isArray(value)) {
    return value
      .filter(isObj)
      .map((item) => ({ label: pickLabel(item), value: pickValue(item) }))
      .filter((r) => r.label != null && Number.isFinite(r.value));
  }
  if (isObj(value)) {
    return Object.entries(value)
      .filter(([, n]) => typeof n === 'number')
      .map(([label, n]) => ({ label, value: n }));
  }
  return [];
}

const prettyKey = (k) => k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase());

export function normalizeDashboard(raw) {
  const data = isObj(raw) ? raw : {};
  const source = isObj(data.totals) ? data.totals : data;

  const totals = Object.entries(source)
    .filter(([, v]) => typeof v === 'number')
    .map(([key, value]) => ({ label: prettyKey(key), value }));

  const byStatus = toRows(data.byStatus);
  const perJob = toRows(data.perJob);
  const perMonth = toRows(data.perMonth).sort((a, b) => a.label.localeCompare(b.label));

  return {
    totals, byStatus, perJob, perMonth,
    recognized: totals.length + byStatus.length + perJob.length + perMonth.length > 0,
  };
}
