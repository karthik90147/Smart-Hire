// Unit tests for the validators in services/ai/resumeCheck.js. Run with: npm test
// No database or AI key is needed: these only check that bad AI answers are rejected
// and that good ones are cleaned and completed the way the pages expect.
const test = require('node:test');
const assert = require('node:assert/strict');
const { validateJobFit, validateScore, SECTIONS } = require('../services/ai/resumeCheck');

const goodFit = () => ({
  matchScore: 55,
  summary: 'Some fit.',
  matchingSkills: ['React'],
  missingSkills: ['Docker', 'TypeScript'],
  strengths: ['Projects'],
  resumeTips: ['Add numbers'],
  learningPlan: [{ skill: 'docker', whyItMatters: 'w', steps: ['a', 'b', 'c'], timeEstimate: '2 weeks', practiceIdea: 'p' }],
});

test('job fit: every missing skill gets a plan item, matched ignoring case', () => {
  const out = validateJobFit(goodFit());
  assert.deepEqual(out.learningPlan.map((p) => p.skill), ['Docker', 'TypeScript']);
  assert.equal(out.learningPlan[0].steps.length, 3);
  assert.deepEqual(out.learningPlan[1].steps, []);
});

test('job fit: plan items for skills that are not missing are dropped', () => {
  const raw = goodFit();
  raw.learningPlan.push({ skill: 'Kubernetes', whyItMatters: 'x', steps: ['a'] });
  assert.equal(validateJobFit(raw).learningPlan.length, 2);
});

test('job fit: rejects a score outside 0 to 100 and a wrong shape', () => {
  assert.throws(() => validateJobFit({ ...goodFit(), matchScore: 140 }));
  assert.throws(() => validateJobFit({ ...goodFit(), matchScore: 'high' }));
  assert.throws(() => validateJobFit(null));
  assert.throws(() => validateJobFit({ ...goodFit(), summary: 5 }));
});

test('score: overall is the average of the five sections, computed in code', () => {
  const sections = Object.fromEntries(SECTIONS.map((s, i) => [s.key, { score: 60 + i * 10, feedback: 'ok' }]));
  const out = validateScore({ sections, overallScore: 5, strengths: ['a'], improvements: ['b'] });
  assert.equal(out.overallScore, 80);
  assert.equal(out.sections.length, 5);
  assert.deepEqual(out.missingSections, []);
});

test('score: a missing section is rejected', () => {
  const sections = Object.fromEntries(SECTIONS.slice(1).map((s) => [s.key, { score: 50, feedback: '' }]));
  assert.throws(() => validateScore({ sections, strengths: [], improvements: [] }));
});
