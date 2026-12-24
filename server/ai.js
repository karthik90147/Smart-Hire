const { computeOverallScore } = require('./services/ai/interviewReport');
console.log(computeOverallScore([
  { evaluation: { relevance: 8, correctness: 6, explanation: 7, problemSolving: 5, clarity: 9 } },
  { evaluation: { relevance: 4, correctness: 4, explanation: 4, problemSolving: 4, clarity: 4 } },
]));