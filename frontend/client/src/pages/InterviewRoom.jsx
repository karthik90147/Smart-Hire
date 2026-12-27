  import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import api from '../services/api';

// Settings you may need to match to your backend (see "Check these" below the code).
const TOTAL_QUESTIONS = 5;
const QUESTION_ID_FIELD = 'questionId'; // the body field your answer route reads for the question id
const MIN_ANSWER = 10;
const MAX_ANSWER = 5000;                // same limit as the InterviewResponse model

export default function InterviewRoom() {
  const { id } = useParams();            // the interview id from the URL
  const navigate = useNavigate();

  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true);       // first load only
  const [submitting, setSubmitting] = useState(false); // while an answer is being sent and scored
  const [error, setError] = useState('');

  const started = useRef(false); // stops the start call running twice in React dev mode

  function goToResults() {
    navigate(`/interview/${id}/results`, { replace: true });
  }

  // Ask the server for the next question.
  // afterAnswer is true when we just submitted one: then a "no more questions" reply means we are finished.
  async function loadNext(afterAnswer = false) {
    try {
      const res = await api.get(`/interviews/${id}/next`);
      if (res.data.done) {
        goToResults();
        return;
      }
      setQuestion(res.data.question ?? res.data);
    } catch (err) {
      if (afterAnswer && err.response?.status === 400) {
        goToResults(); // the last question was answered, so there is nothing next
        return;
      }
      setQuestion(null);
      setError(err.response?.data?.message || 'Could not load the next question');
    }
  }

  useEffect(() => {
    if (started.current) return;
    started.current = true;

    async function begin() {
      try {
        await api.post(`/interviews/${id}/start`);
      } catch {
        // Already started or already finished. Not a problem, so carry on.
      }
      await loadNext();
      setLoading(false);
    }
    begin();
  }, [id]);

  async function handleSubmit(e) {
    e.preventDefault();
    const text = answer.trim();
    if (text.length < MIN_ANSWER) {
      setError(`Please write at least ${MIN_ANSWER} characters.`);
      return;
    }
    setSubmitting(true);
    setError('');
    try {
      await api.post(`/interviews/${id}/answer`, {
        [QUESTION_ID_FIELD]: question._id,
        answer: text,
      });
      setAnswer('');
      await loadNext(true);
    } catch (err) {
      setError(err.response?.data?.message || 'Could not submit your answer. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) return <p>Loading your interview...</p>;

  if (!question) {
    return (
      <div className="space-y-3">
        <p className="rounded bg-red-50 p-3 text-sm text-red-700">{error || 'No question available.'}</p>
        <Link to="/candidate" className="text-sm text-indigo-600">← Back to my page</Link>
        {' · '}
        <Link to={`/interview/${id}/results`} className="text-sm text-indigo-600">View results</Link>
      </div>
    );
  }

  const progress = ((question.order - 1) / TOTAL_QUESTIONS) * 100;

  return (
    <div className="mx-auto max-w-2xl space-y-4">
      <div>
        <div className="mb-1 flex justify-between text-sm text-slate-500">
          <span>Question {question.order} of {TOTAL_QUESTIONS}</span>
          <span className="rounded bg-slate-100 px-2 py-0.5 text-xs">{question.type}</span>
        </div>
        <div className="h-2 rounded bg-slate-200">
          <div className="h-2 rounded bg-indigo-600 transition-all" style={{ width: `${progress}%` }} />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-3 rounded-xl border border-slate-200 bg-white p-5">
        <p className="text-lg font-medium">{question.text}</p>

        <textarea
          className="w-full rounded border border-slate-300 p-3"
          rows={8}
          maxLength={MAX_ANSWER}
          placeholder="Type your answer here..."
          value={answer}
          onChange={(e) => setAnswer(e.target.value)}
          disabled={submitting}
        />
        <div className="flex items-center justify-between text-xs text-slate-500">
          <span>{answer.length} / {MAX_ANSWER}</span>
          <span>You cannot change an answer after submitting.</span>
        </div>

        {error && <p className="text-sm text-red-700">{error}</p>}

        <button
          disabled={submitting}
          className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50"
        >
          {submitting ? 'Submitting and scoring (a few seconds)...' : 'Submit answer'}
        </button>
      </form>
    </div>
  );
}