require('dotenv').config();
const { generateQuestions } = require('./services/ai/interviewQuestions');

generateQuestions({
  candidateName: 'Chittirajula Karthik',
  job: { title: 'MERN Developer', experienceLevel: 'fresher', skills: ['React', 'Node.js', 'MongoDB'], description: 'Build web apps with the MERN stack.' },
  resumeText: 'Built SkillSwap with React, Node.js, Express and MongoDB. JWT auth, REST APIs. 2026 B.Tech CSE.',
})
  .then((q) => console.log(JSON.stringify(q, null, 2)))
  .catch((e) => console.log('ERR', e.message));