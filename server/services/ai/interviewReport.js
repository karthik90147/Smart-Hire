const { generateJson } = require('./gemini');
const { cleanList } = require('./validate');
const SCORE_FIELDS = ['relevance', 'correctness', 'explanation', 'problemSolving', 'clarity'];

// Average of every score on every answer (each 0 to 10), as a number from 0 to 100
function computeOverallScore(responses) {
  const scores = responses.flatMap((response) =>
    SCORE_FIELDS
      .map((field) => response.evaluation?.[field])
      .filter((score) => typeof score === 'number' && Number.isFinite(score))
  );
  if (scores.length === 0) return 0;

  return Math.round((scores.reduce((sum, score) => sum + score, 0) / scores.length) * 10);
}

function buildPrompt(job, items) {
  const lines = items
    .map((i) => `Q${i.order} (${i.type}): ${i.question}\n  Scores (0-10): ${SCORE_FIELDS.map((f) => `${f}=${i.evaluation[f]}`).join(', ')}\n  Feedback: ${i.evaluation.feedback}`)
    .join('\n\n');

  return `You are helping a recruiter understand the results of a written interview. You do not make hiring decisions and you must not recommend hiring or rejecting anyone.

JOB
Title: ${job.title}
Experience level: ${job.experienceLevel}

PER-QUESTION RESULTS
${lines}

RULES
- Use only the results above. Do not invent anything.
- Judge only job-related skills shown in the answers.
- summary: 3 to 4 sentences describing how the candidate did overall.
- strengths: 2 to 4 short points. improvements: 2 to 4 short points.

Return JSON only, with exactly these keys:
{ "summary": "...", "strengths": ["..."], "improvements": ["..."] }`;
}

async function generateReport({ job, responses }) {
  // responses: InterviewResponse documents, each with .question populated ({ order, type, text }) and .evaluation
  const items = responses
    .map((r) => ({ order: r.question.order, type: r.question.type, question: r.question.text, evaluation: r.evaluation }))
    .sort((a, b) => a.order - b.order);

  const raw = await generateJson(buildPrompt(job, items));

  if (typeof raw.summary !== 'string') {
    throw new Error('AI returned an invalid summary');
  }

  return {
    overallScore: computeOverallScore(responses),
    summary: raw.summary.slice(0, 800),
    strengths: cleanList(raw.strengths, 'strengths', 4),
    improvements: cleanList(raw.improvements, 'improvements', 4),
  };
}

module.exports = { generateReport, computeOverallScore };
