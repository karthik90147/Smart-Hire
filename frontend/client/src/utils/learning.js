// MAIN AGENDA: turn a skill name ("Docker", "Tailwind CSS") into places to learn it.
//
// Why this file exists: the AI is told NOT to write web links, because an AI can invent a link that
// looks real but goes nowhere. Instead the links come from here:
//   1. an official-documentation list we wrote ourselves (these pages are real and free), and
//   2. search links that always work, even for a skill we have never heard of.
//
// resourcesFor("docker") -> [{ label, url, kind }]   kind is "official" or "search"

// Each entry: words that identify the skill (lowercase), and one official starting point.
const OFFICIAL = [
  { match: ['react'], label: 'React: Learn (react.dev)', url: 'https://react.dev/learn' },
  { match: ['node.js', 'nodejs', 'node'], label: 'Node.js: Learn', url: 'https://nodejs.org/en/learn' },
  { match: ['express', 'express.js', 'expressjs'], label: 'Express: Getting started', url: 'https://expressjs.com/en/starter/installing.html' },
  { match: ['mongodb', 'mongoose', 'mongo'], label: 'MongoDB University (free courses)', url: 'https://learn.mongodb.com/' },
  { match: ['javascript', 'js', 'es6'], label: 'MDN: JavaScript guide', url: 'https://developer.mozilla.org/en-US/docs/Web/JavaScript/Guide' },
  { match: ['typescript', 'ts'], label: 'TypeScript documentation', url: 'https://www.typescriptlang.org/docs/' },
  { match: ['html', 'html5'], label: 'MDN: Learn HTML', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Structuring_content' },
  { match: ['css', 'css3', 'sass'], label: 'MDN: Learn CSS', url: 'https://developer.mozilla.org/en-US/docs/Learn_web_development/Core/Styling_basics' },
  { match: ['tailwind', 'tailwind css', 'tailwindcss'], label: 'Tailwind CSS documentation', url: 'https://tailwindcss.com/docs' },
  { match: ['git', 'github', 'version control'], label: 'Pro Git (free book)', url: 'https://git-scm.com/book/en/v2' },
  { match: ['docker', 'containers'], label: 'Docker: Get started', url: 'https://docs.docker.com/get-started/' },
  { match: ['kubernetes', 'k8s'], label: 'Kubernetes tutorials', url: 'https://kubernetes.io/docs/tutorials/' },
  { match: ['postgresql', 'postgres'], label: 'PostgreSQL tutorial', url: 'https://www.postgresql.org/docs/current/tutorial.html' },
  { match: ['sql', 'mysql'], label: 'W3Schools: SQL tutorial', url: 'https://www.w3schools.com/sql/' },
  { match: ['python'], label: 'Python tutorial (docs.python.org)', url: 'https://docs.python.org/3/tutorial/' },
  { match: ['pandas'], label: 'Pandas: 10 minutes to pandas', url: 'https://pandas.pydata.org/docs/user_guide/10min.html' },
  { match: ['java'], label: 'Dev.java: Learn', url: 'https://dev.java/learn/' },
  { match: ['jest', 'testing', 'unit testing', 'vitest', 'testing library'], label: 'Jest: Getting started', url: 'https://jestjs.io/docs/getting-started' },
  { match: ['selenium', 'webdriver'], label: 'Selenium documentation', url: 'https://www.selenium.dev/documentation/' },
  { match: ['next.js', 'nextjs', 'next'], label: 'Next.js: Learn', url: 'https://nextjs.org/learn' },
  { match: ['redux', 'redux toolkit'], label: 'Redux: Essentials tutorial', url: 'https://redux.js.org/tutorials/essentials/part-1-overview-concepts' },
  { match: ['graphql'], label: 'GraphQL: Learn', url: 'https://graphql.org/learn/' },
  { match: ['power bi', 'powerbi'], label: 'Microsoft Learn: Power BI', url: 'https://learn.microsoft.com/en-us/power-bi/' },
  { match: ['aws', 'amazon web services'], label: 'AWS: Getting started', url: 'https://aws.amazon.com/getting-started/' },
  { match: ['rest', 'rest api', 'rest apis', 'api', 'apis'], label: 'MDN: HTTP overview', url: 'https://developer.mozilla.org/en-US/docs/Web/HTTP/Overview' },
];

const enc = encodeURIComponent;

function clean(skill) {
  return String(skill || '').trim().slice(0, 60);
}

export function resourcesFor(skill) {
  const name = clean(skill);
  if (!name) return [];
  const key = name.toLowerCase();

  const official = OFFICIAL.find((o) => o.match.includes(key));
  const list = [];
  if (official) list.push({ label: official.label, url: official.url, kind: 'official' });

  list.push(
    { label: `Video tutorials for ${name}`, url: `https://www.youtube.com/results?search_query=${enc(name + ' tutorial for beginners')}`, kind: 'search' },
    { label: `Free articles and courses`, url: `https://www.freecodecamp.org/news/search/?query=${enc(name)}`, kind: 'search' },
    { label: `Search the web`, url: `https://www.google.com/search?q=${enc('learn ' + name + ' for beginners')}`, kind: 'search' },
  );
  return list;
}

// "Mark as learned" is remembered in this browser only, per user. Wrapped in try/catch because
// browser storage can be blocked or empty.
const storageKey = (userId) => `smarthire.learned.${userId}`;

export function loadLearned(userId) {
  try {
    const parsed = JSON.parse(localStorage.getItem(storageKey(userId)) || '[]');
    return Array.isArray(parsed) ? parsed.filter((s) => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function saveLearned(userId, list) {
  try {
    localStorage.setItem(storageKey(userId), JSON.stringify(list));
  } catch {
    /* storage blocked: the tick simply will not be remembered */
  }
}

// Combine the missing skills from all saved job-fit checks into one list.
// Input: the array from GET /api/resume-checks/mine. Output: one item per skill, most-needed first.
export function buildLearningList(checks) {
  const bySkill = new Map();
  const fits = (Array.isArray(checks) ? checks : []).filter((c) => c.kind === 'job_fit' && c.result);

  for (const check of fits) {
    const jobTitle = check.job?.title || 'a job';
    const plan = Array.isArray(check.result.learningPlan) ? check.result.learningPlan : [];
    for (const skill of check.result.missingSkills || []) {
      const key = skill.toLowerCase();
      const item = plan.find((p) => String(p.skill).toLowerCase() === key) || {};
      const entry = bySkill.get(key) || { skill, jobs: [], plan: null };
      if (!entry.jobs.includes(jobTitle)) entry.jobs.push(jobTitle);
      // keep the first plan that actually has steps
      if (!entry.plan && (item.steps?.length || item.whyItMatters)) entry.plan = item;
      bySkill.set(key, entry);
    }
  }
  return [...bySkill.values()].sort((a, b) => b.jobs.length - a.jobs.length || a.skill.localeCompare(b.skill));
}
