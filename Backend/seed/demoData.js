// demoData.js - the made-up people, jobs and resumes used by seed.js.
//
// Everything here is fictional. Nothing comes from a real person, and no real resume file is
// involved: each resume only has the "extracted text" that the AI features read.
// Every demo account uses an email ending in @smarthire.demo, which is how seed.js
// knows what it is allowed to delete again.

const DEMO_DOMAIN = '@smarthire.demo';
const DEMO_PASSWORD = 'Demo@12345';

const recruiters = [
  {
    key: 'priya',
    name: 'Priya Nair',
    email: `priya.recruiter${DEMO_DOMAIN}`,
    headline: 'Talent acquisition lead hiring freshers and juniors',
    phone: '9000000001',
  },
  {
    key: 'rohan',
    name: 'Rohan Mehta',
    email: `rohan.recruiter${DEMO_DOMAIN}`,
    headline: 'Hiring manager, analytics team',
    phone: '9000000002',
  },
];

const candidates = [
  {
    key: 'aarav',
    name: 'Aarav Sharma',
    email: `aarav.candidate${DEMO_DOMAIN}`,
    headline: 'MERN stack fresher who builds and ships small full-stack apps',
    skills: ['JavaScript', 'React', 'Node.js', 'Express', 'MongoDB', 'Git', 'REST APIs'],
    experienceYears: 0,
    phone: '9000000011',
  },
  {
    key: 'diya',
    name: 'Diya Reddy',
    email: `diya.candidate${DEMO_DOMAIN}`,
    headline: 'Frontend developer with one year of React experience',
    skills: ['JavaScript', 'React', 'CSS', 'HTML', 'Redux', 'Git'],
    experienceYears: 1,
    phone: '9000000012',
  },
  {
    key: 'kabir',
    name: 'Kabir Singh',
    email: `kabir.candidate${DEMO_DOMAIN}`,
    headline: 'Aspiring QA automation engineer',
    skills: ['Java', 'Selenium', 'SQL', 'Manual Testing', 'Postman'],
    experienceYears: 0,
    phone: '9000000013',
  },
  {
    key: 'meera',
    name: 'Meera Iyer',
    email: `meera.candidate${DEMO_DOMAIN}`,
    headline: 'Data enthusiast working with Python and SQL',
    skills: ['Python', 'SQL', 'Pandas', 'Excel', 'Power BI'],
    experienceYears: 1,
    phone: '9000000014',
  },
  {
    key: 'sanjay',
    name: 'Sanjay Patel',
    email: `sanjay.candidate${DEMO_DOMAIN}`,
    headline: 'Recent graduate looking for a first software role',
    skills: ['C', 'HTML'],
    experienceYears: 0,
    phone: '9000000015',
  },
];

const jobs = [
  {
    key: 'mern',
    recruiter: 'priya',
    title: 'MERN Stack Developer',
    description:
      'Join our product team to build and maintain web features end to end. You will build React screens, ' +
      'write Express and Node.js APIs, model data in MongoDB, and package services with Docker. ' +
      'We value clear code, small pull requests and a habit of learning in public. Freshers are welcome.',
    skills: ['React', 'Node.js', 'Express', 'MongoDB', 'Git', 'REST APIs', 'Docker'],
    location: 'Hyderabad',
    salary: 600000,
    experience: 0,
    experienceLevel: 'fresher',
    employmentType: 'full-time',
    status: 'open',
    createdAt: '2026-08-12',
  },
  {
    key: 'frontend',
    recruiter: 'priya',
    title: 'Frontend Engineer',
    description:
      'Own the candidate-facing web app. You will build accessible, responsive interfaces with React, ' +
      'TypeScript and Tailwind CSS, and cover them with tests. You will work closely with design and backend.',
    skills: ['React', 'TypeScript', 'Tailwind CSS', 'Testing', 'Git'],
    location: 'Remote',
    salary: 900000,
    experience: 1,
    experienceLevel: 'junior',
    employmentType: 'full-time',
    status: 'open',
    createdAt: '2026-09-03',
  },
  {
    key: 'qa',
    recruiter: 'priya',
    title: 'QA Automation Intern',
    description:
      'A six-month internship in our quality team. You will write automated browser tests with Selenium and Java, ' +
      'check data with SQL and report bugs clearly. You will be mentored by a senior QA engineer.',
    skills: ['Selenium', 'Java', 'SQL', 'Test Cases'],
    location: 'Bengaluru',
    salary: 240000,
    experience: 0,
    experienceLevel: 'fresher',
    employmentType: 'internship',
    status: 'open',
    createdAt: '2026-10-05',
  },
  {
    key: 'backend',
    recruiter: 'priya',
    title: 'Backend Developer',
    description:
      'Design and run the services behind our hiring platform. You will build Node.js APIs, tune PostgreSQL queries, ' +
      'containerise services with Docker and deploy on AWS. This role has been filled.',
    skills: ['Node.js', 'PostgreSQL', 'Docker', 'AWS'],
    location: 'Pune',
    salary: 1500000,
    experience: 3,
    experienceLevel: 'mid',
    employmentType: 'full-time',
    status: 'closed',
    createdAt: '2026-08-25',
  },
  {
    key: 'analyst',
    recruiter: 'rohan',
    title: 'Data Analyst',
    description:
      'Turn hiring data into decisions. You will write SQL, clean data with Python and Pandas, and build ' +
      'dashboards in Power BI for the recruiting team.',
    skills: ['SQL', 'Python', 'Pandas', 'Power BI', 'Excel'],
    location: 'Chennai',
    salary: 700000,
    experience: 1,
    experienceLevel: 'junior',
    employmentType: 'full-time',
    status: 'open',
    createdAt: '2026-11-10',
  },
];

// Resume text is deliberately realistic but short. Sanjay's is weak on purpose so the
// resume score and the learning plan have something to say.
const resumes = {
  aarav: {
    fileName: 'Aarav_Sharma_Resume.pdf',
    text: `Aarav Sharma
MERN Stack Developer (Fresher)

SUMMARY
Computer science graduate who enjoys building full-stack web apps. Comfortable with React, Node.js, Express and MongoDB, and with working through code review.

SKILLS
JavaScript, React, Node.js, Express, MongoDB, Mongoose, Git, GitHub, REST APIs, Postman, HTML, CSS

PROJECTS
TaskFlow - a team task board (React, Express, MongoDB)
- Built JWT login, role-based access and CRUD APIs used by 40 classmates during a hackathon.
- Added pagination and indexes that cut the board load time from 1.8 s to 0.6 s.
BookNest - a book exchange app
- Built search and filters with React and a Node.js API, deployed the API on Render and the app on Vercel.

EDUCATION
B.Tech in Computer Science and Engineering, 2026, CGPA 8.4

CERTIFICATIONS
Meta Front-End Developer course (Coursera)`,
  },
  diya: {
    fileName: 'Diya_Reddy_Resume.pdf',
    text: `Diya Reddy
Frontend Developer

EXPERIENCE
Frontend Intern, PixelCraft Studio (Jan 2026 - Dec 2026)
- Built 12 reusable React components used across three client dashboards.
- Moved shared state to Redux Toolkit and removed 30 percent of duplicate API calls.
- Fixed 25 cross-browser CSS issues reported by the QA team.

SKILLS
JavaScript, React, Redux, HTML, CSS, Sass, Git, Figma handoff

PROJECTS
Weather Watch - React app using a public weather API with a 7 day chart.
Portfolio site - responsive, 96 Lighthouse performance score.

EDUCATION
B.Sc Computer Science, 2025`,
  },
  kabir: {
    fileName: 'Kabir_Singh_Resume.pdf',
    text: `Kabir Singh
QA Automation Aspirant

SKILLS
Java, Selenium WebDriver, TestNG, SQL, Postman, Manual testing, Test case design, Jira

PROJECTS
Shop Checkout Automation
- Wrote 35 Selenium tests in Java for the login, cart and payment flows of a demo shop.
- Logged 18 bugs in Jira with steps and screenshots; 14 were fixed.
API checks with Postman
- Built a Postman collection of 40 requests with assertions for a student records API.

EDUCATION
B.Tech Information Technology, 2026`,
  },
  meera: {
    fileName: 'Meera_Iyer_Resume.pdf',
    text: `Meera Iyer
Junior Data Analyst

EXPERIENCE
Data Analyst Trainee, RetailBridge (2025 - 2026)
- Cleaned sales data of 200 thousand rows with Python and Pandas, cutting weekly report time from 6 hours to 90 minutes.
- Wrote SQL queries with joins and window functions for the finance team.
- Built a Power BI dashboard tracking monthly revenue used by 8 managers.

SKILLS
Python, Pandas, SQL, Excel, Power BI, Data cleaning, Basic statistics

EDUCATION
B.Sc Statistics, 2025`,
  },
  sanjay: {
    fileName: 'Sanjay_Patel_Resume.pdf',
    text: `Sanjay Patel

I am a hard working person looking for a job in software. I am a fast learner and a team player.

Skills: C, HTML, MS Office

Education: B.Tech, 2026

Projects: Made a calculator in C. Made a college website.`,
  },
};

// status, plus when they applied (spread over the months so the dashboard chart has a shape).
const applications = [
  { job: 'mern', candidate: 'aarav', status: 'interview_completed', at: '2026-09-02' },
  { job: 'mern', candidate: 'diya', status: 'shortlisted', at: '2026-09-18' },
  { job: 'mern', candidate: 'kabir', status: 'under_review', at: '2026-10-07' },
  { job: 'mern', candidate: 'meera', status: 'rejected', at: '2026-10-21' },
  { job: 'mern', candidate: 'sanjay', status: 'applied', at: '2026-12-15' },
  { job: 'frontend', candidate: 'diya', status: 'interview_scheduled', at: '2026-10-02' },
  { job: 'frontend', candidate: 'aarav', status: 'applied', at: '2026-11-20' },
  { job: 'frontend', candidate: 'sanjay', status: 'rejected', at: '2026-11-04' },
  { job: 'qa', candidate: 'kabir', status: 'shortlisted', at: '2026-11-03' },
  { job: 'qa', candidate: 'sanjay', status: 'applied', at: '2026-12-10' },
  { job: 'backend', candidate: 'aarav', status: 'rejected', at: '2026-09-09' },
  { job: 'backend', candidate: 'meera', status: 'applied', at: '2026-09-14' },
  { job: 'analyst', candidate: 'meera', status: 'shortlisted', at: '2026-11-22' },
  { job: 'analyst', candidate: 'kabir', status: 'applied', at: '2026-12-02' },
];

// Saved "AI resume review" shown on the applicants page. Keyed by "job:candidate".
const analyses = {
  'mern:aarav': {
    relevanceScore: 84,
    recommendation: 'interview',
    matchingSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'Git', 'REST APIs'],
    missingSkills: ['Docker'],
    strengths: ['Two full-stack projects with measurable results', 'Deployed apps, not just local demos'],
    improvements: ['Add a short note on testing', 'Mention any Docker exposure'],
    reasons: ['Skills match six of seven requirements', 'Project results are specific'],
    summary: 'Strong fresher profile with relevant projects. Only Docker is missing.',
  },
  'mern:diya': {
    relevanceScore: 66,
    recommendation: 'maybe',
    matchingSkills: ['React', 'Git'],
    missingSkills: ['Node.js', 'Express', 'MongoDB', 'REST APIs', 'Docker'],
    strengths: ['Real client work with React', 'Clear impact numbers'],
    improvements: ['Show any backend work'],
    reasons: ['Strong frontend, no backend evidence'],
    summary: 'A good React developer, but the role needs backend skills that are not shown yet.',
  },
  'mern:kabir': {
    relevanceScore: 31,
    recommendation: 'not_recommended',
    matchingSkills: ['REST APIs'],
    missingSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'Docker', 'Git'],
    strengths: ['Good testing habits'],
    improvements: ['Build one full-stack project'],
    reasons: ['Profile points to QA, not web development'],
    summary: 'The profile fits a QA role much better than this one.',
  },
  'mern:meera': {
    relevanceScore: 22,
    recommendation: 'not_recommended',
    matchingSkills: [],
    missingSkills: ['React', 'Node.js', 'Express', 'MongoDB', 'Docker', 'REST APIs'],
    strengths: ['Strong data work'],
    improvements: ['Apply to data roles'],
    reasons: ['Skills are in a different area'],
    summary: 'Strong data skills, but almost none of the required web stack.',
  },
  'frontend:diya': {
    relevanceScore: 78,
    recommendation: 'interview',
    matchingSkills: ['React', 'Git'],
    missingSkills: ['TypeScript', 'Tailwind CSS', 'Testing'],
    strengths: ['One year of real React work', 'Reusable component experience'],
    improvements: ['Add TypeScript and test examples'],
    reasons: ['Core React skills match', 'Gaps are quick to learn'],
    summary: 'Solid React experience. TypeScript and testing are the main gaps.',
  },
  'qa:kabir': {
    relevanceScore: 88,
    recommendation: 'interview',
    matchingSkills: ['Selenium', 'Java', 'SQL', 'Test Cases'],
    missingSkills: [],
    strengths: ['Hands-on Selenium project', 'Clear bug reports'],
    improvements: ['Add a CI example'],
    reasons: ['All required skills shown with projects'],
    summary: 'An excellent match for an internship, with real automation work.',
  },
  'analyst:meera': {
    relevanceScore: 91,
    recommendation: 'interview',
    matchingSkills: ['SQL', 'Python', 'Pandas', 'Power BI', 'Excel'],
    missingSkills: [],
    strengths: ['Measured time savings', 'Dashboard used by managers'],
    improvements: ['Add a statistics project'],
    reasons: ['Every required skill is backed by experience'],
    summary: 'Very strong match with clear, measurable results.',
  },
};

// One finished interview and one waiting to be taken.
const interviews = {
  completed: {
    job: 'mern',
    candidate: 'aarav',
    startedAt: '2026-09-20T10:00:00Z',
    completedAt: '2026-09-20T10:35:00Z',
    summary:
      'Aarav explains core concepts clearly and backs answers with his own projects. He was less sure about ' +
      'scaling and containers, which matches the one gap in his resume.',
    strengths: ['Clear explanations of the request flow', 'Uses examples from his own projects'],
    improvements: ['Practise explaining indexes and trade-offs', 'Learn the basics of Docker'],
    questions: [
      {
        type: 'technical',
        text: 'Explain what happens from the moment a user clicks "Login" in your React app until they see the dashboard.',
        answer:
          'The form sends the email and password with axios to my Express login route. The route finds the user, ' +
          'compares the password hash with bcrypt and returns a JWT. React stores the token, an interceptor adds it ' +
          'to later requests, and a protected route lets the user in to the dashboard.',
        scores: [9, 8, 8, 7, 9],
        feedback: 'Complete and in the right order. Mentioning token expiry would make it stronger.',
        suggestions: ['Mention token expiry and refresh'],
      },
      {
        type: 'technical',
        text: 'Why did you add an index in TaskFlow, and how do you know it helped?',
        answer:
          'Loading the board was slow because the query filtered tasks by board id. I added an index on that field. ' +
          'I measured the request time before and after, and it went from about 1.8 seconds to 0.6 seconds.',
        scores: [9, 8, 7, 8, 8],
        feedback: 'Good use of a measurement. Explain why the index helps, not only that it does.',
        suggestions: ['Explain how an index avoids scanning every document'],
      },
      {
        type: 'problem_solving',
        text: 'An API endpoint returns 10,000 records and the page freezes. How would you fix it?',
        answer:
          'I would add pagination on the server with limit and skip, return a total count, and load more pages as the ' +
          'user scrolls. I would also only return the fields the screen needs.',
        scores: [8, 8, 7, 8, 8],
        feedback: 'Sensible. Cursor-based pagination would be better for very large lists.',
        suggestions: ['Read about cursor-based pagination'],
      },
      {
        type: 'behavioral',
        text: 'Tell me about a time you disagreed with a teammate. What did you do?',
        answer:
          'In the hackathon my teammate wanted to store files in the database. I suggested cloud storage and showed ' +
          'a small test. We tried it, it was simpler, and we kept it.',
        scores: [8, 7, 7, 7, 8],
        feedback: 'Good outcome. Say more about how you listened to their reasons.',
        suggestions: ['Describe the other person view before your own'],
      },
      {
        type: 'technical',
        text: 'What is Docker used for, and have you used it?',
        answer:
          'It packages an app with what it needs so it runs the same everywhere. I have only read about it and have ' +
          'not built an image yet.',
        scores: [5, 5, 4, 5, 7],
        feedback: 'Honest answer. Try building one image for your own project this week.',
        suggestions: ['Containerise TaskFlow with a Dockerfile'],
      },
    ],
  },
  scheduled: {
    job: 'frontend',
    candidate: 'diya',
    questions: [
      { type: 'technical', text: 'How does React decide when to re-render a component?' },
      { type: 'technical', text: 'What problem does TypeScript solve in a large React codebase?' },
      { type: 'problem_solving', text: 'A list of 5,000 items scrolls slowly. What would you check first?' },
      { type: 'technical', text: 'How would you test a form that shows an error message for a bad email?' },
      { type: 'behavioral', text: 'Describe a time a design was hard to build. How did you handle it?' },
    ],
  },
};

// What the demo candidates have already saved in "Resume tools". Passed through the real
// validators in seed.js so the demo data cannot drift away from what the AI features return.
const checks = {
  aaravFitFrontend: {
    candidate: 'aarav',
    job: 'frontend',
    kind: 'job_fit',
    raw: {
      matchScore: 58,
      summary:
        'You have the React and Git basics this role needs and two real projects. TypeScript, Tailwind CSS and ' +
        'testing are not on your resume yet, and they are central to this job.',
      matchingSkills: ['React', 'Git'],
      missingSkills: ['TypeScript', 'Tailwind CSS', 'Testing'],
      strengths: ['Two deployed projects', 'Clear, measured results'],
      resumeTips: ['Add a Skills line for TypeScript once you have used it', 'Mention that you review your own pull requests'],
      learningPlan: [
        {
          skill: 'TypeScript',
          whyItMatters: 'The team writes every component in TypeScript, so reading and writing types is expected from day one.',
          steps: ['Read the handbook basics: types, interfaces, unions', 'Convert one small component of BookNest to TypeScript', 'Type your API responses'],
          timeEstimate: '2 to 3 weeks',
          practiceIdea: 'Convert the BookNest search page to TypeScript and fix every error without using any.',
        },
        {
          skill: 'Tailwind CSS',
          whyItMatters: 'All screens are styled with Tailwind utilities rather than separate CSS files.',
          steps: ['Follow the core concepts in the docs', 'Rebuild one page you already made', 'Learn responsive and dark variants'],
          timeEstimate: '1 week',
          practiceIdea: 'Restyle your portfolio with Tailwind and keep it responsive on a phone.',
        },
        {
          skill: 'Testing',
          whyItMatters: 'Features ship with tests, so you will write component tests from your first week.',
          steps: ['Learn what a unit test and a component test are', 'Write three tests for a form with Vitest and Testing Library', 'Run them on every commit'],
          timeEstimate: '2 weeks',
          practiceIdea: 'Test a login form: empty fields, bad email, and a successful submit.',
        },
      ],
    },
  },
  aaravScore: {
    candidate: 'aarav',
    kind: 'resume_score',
    raw: {
      sections: {
        structure: { score: 82, feedback: 'Sections are clear and in a sensible order.' },
        skills: { score: 78, feedback: 'The list is relevant. Group it into languages, frameworks and tools.' },
        impact: { score: 80, feedback: 'Both projects have numbers, which is great. Add one more result for BookNest.' },
        clarity: { score: 74, feedback: 'Mostly plain and specific. Cut the summary down to two sentences.' },
        completeness: { score: 70, feedback: 'Education and projects are present. There is no mention of testing or teamwork.' },
      },
      strengths: ['Projects with measurable results', 'Clean structure', 'Deployed apps'],
      improvements: [
        'Add a number to the BookNest bullet, such as users or search speed',
        'Group skills into languages, frameworks and tools',
        'Add one line about testing',
        'Shorten the summary to two sentences',
      ],
      missingSections: [],
    },
  },
  sanjayScore: {
    candidate: 'sanjay',
    kind: 'resume_score',
    raw: {
      sections: {
        structure: { score: 45, feedback: 'The sections are there but they are only one line each.' },
        skills: { score: 35, feedback: 'Only three skills are listed and none are shown in use.' },
        impact: { score: 20, feedback: 'The projects have no detail and no results.' },
        clarity: { score: 40, feedback: 'The summary uses general phrases such as hard working and fast learner.' },
        completeness: { score: 40, feedback: 'Education has no college or marks. There is no experience or certification.' },
      },
      strengths: ['Has a list of skills and two projects to build on'],
      improvements: [
        'Replace the general summary with what you can build, for example "I build small websites with HTML and CSS"',
        'Turn each project into two bullets: what you built and what it does',
        'Add the tools you used for each project',
        'Add your college, degree and marks',
        'Add one new project that uses a database',
      ],
      missingSections: ['Experience', 'Certifications'],
    },
  },
  sanjayFitMern: {
    candidate: 'sanjay',
    job: 'mern',
    kind: 'job_fit',
    raw: {
      matchScore: 12,
      summary:
        'Your resume shows HTML and C, but the role needs React, Node.js and a database. This is a big gap, but ' +
        'it can be closed with a few focused projects.',
      matchingSkills: ['HTML'],
      missingSkills: ['React', 'Node.js', 'MongoDB', 'Git'],
      strengths: ['You already have HTML and basic programming'],
      resumeTips: ['Describe each project with the tools you used'],
      learningPlan: [
        {
          skill: 'Git',
          whyItMatters: 'Every team shares code through Git, so it is needed before anything else.',
          steps: ['Learn init, add, commit, branch and merge', 'Create a GitHub account and push a project', 'Open a pull request on your own repo'],
          timeEstimate: '3 to 4 days',
          practiceIdea: 'Put your college website on GitHub with at least ten small commits.',
        },
        {
          skill: 'React',
          whyItMatters: 'The role builds every screen with React.',
          steps: ['Learn components, props and state', 'Build a to-do app', 'Fetch data from a public API'],
          timeEstimate: '4 to 6 weeks',
          practiceIdea: 'Rebuild your college website as a React app with a search box.',
        },
        {
          skill: 'Node.js',
          whyItMatters: 'The APIs behind the screens are written in Node.js.',
          steps: ['Learn modules and npm', 'Write a small Express server with two routes', 'Return JSON'],
          timeEstimate: '3 weeks',
          practiceIdea: 'Create a small API that returns a list of students.',
        },
        {
          skill: 'MongoDB',
          whyItMatters: 'Data is stored in MongoDB, so you will read and write documents daily.',
          steps: ['Learn documents and collections', 'Use Atlas free tier', 'Connect it to your Node.js server with Mongoose'],
          timeEstimate: '2 weeks',
          practiceIdea: 'Save the students from your API into MongoDB instead of a list in code.',
        },
      ],
    },
  },
};

module.exports = {
  DEMO_DOMAIN,
  DEMO_PASSWORD,
  recruiters,
  candidates,
  jobs,
  resumes,
  applications,
  analyses,
  interviews,
  checks,
};
