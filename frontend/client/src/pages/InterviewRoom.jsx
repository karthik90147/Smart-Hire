// MAIN AGENDA: where the candidate takes the AI text interview, ONE question at a time.
// The page asks the server for "the next question", shows it, sends the typed answer (the server
// scores it with AI in the same request), then asks for the next one. When no questions are
// left it moves to the results page, which shows a thank-you to candidates.
//
// The server decides the order of questions, so a candidate cannot skip ahead.
//
// Backend calls: POST /api/interviews/:id/start, GET /api/interviews/:id/next,
//                POST /api/interviews/:id/answer  { questionId, answer }

import { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import api from '../services/api';
import Notice from '../components/Notice';
import { Spinner } from '../components/ui';

const DEFAULT_TOTAL = 5;
const QUESTION_ID_FIELD = 'questionId'; // the body field your answer route reads for the question id
const MIN_ANSWER = 10;
const MAX_ANSWER = 5000; // same limit as the InterviewResponse model

export default function InterviewRoom() {
  const { id } = useParams(); // the interview id from the URL
  const navigate = useNavigate();

  const [question, setQuestion] = useState(null);
  const [total, setTotal] = useState(DEFAULT_TOTAL);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(true); // first load only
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
      if (Number.isFinite(res.data.total)) setTotal(res.data.total);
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

  if (loading) {
    return (
      <div className="grid min-h-[40vh] place-items-center text-center">
        <div className="space-y-3"><Spinner className="mx-auto h-7 w-7" /><p className="text-sm text-muted">Loading your interview...</p></div>
      </div>
    );
  }

  if (!question) {
    return (
      <div className="mx-auto max-w-xl space-y-4">
        <Notice>{error || 'No question available.'}</Notice>
        <div className="flex gap-3 text-sm">
          <Link to="/candidate" className="link">Back to my page</Link>
          <Link to={`/interview/${id}/results`} className="link">View summary</Link>
        </div>
      </div>
    );
  }

  const current = question.order; // 1-based position of this question

  return (
    <div className="mx-auto max-w-2xl space-y-5">
      {/* progress: one segment per question, filled up to the current one */}
      <div>
        <div className="mb-2 flex items-center justify-between text-sm">
          <span className="font-semibold">Question {current} of {total}</span>
          <span className="chip-neutral capitalize">{question.type}</span>
        </div>
        <div className="flex gap-1.5" role="progressbar" aria-valuemin={1} aria-valuemax={total} aria-valuenow={current}>
          {Array.from({ length: total }, (_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full transition-colors ${i < current ? 'bg-brand-600' : 'bg-slate-200'}`} />
          ))}
        </div>
      </div>

      <form onSubmit={handleSubmit} className="card space-y-4 p-6 sm:p-8">
        <h1 className="text-xl font-bold leading-snug sm:text-2xl">{question.text}</h1>

        <div>
          <label htmlFor="answer" className="sr-only">Your answer</label>
          <textarea
            id="answer"
            className="input min-h-48 leading-relaxed"
            rows={8}
            maxLength={MAX_ANSWER}
            placeholder="Type your answer here. Explain your thinking in your own words."
            value={answer}
            onChange={(e) => setAnswer(e.target.value)}
            disabled={submitting}
          />
          <div className="mt-1.5 flex items-center justify-between text-xs text-muted">
            <span>{answer.length} / {MAX_ANSWER}</span>
            <span>You cannot change an answer after submitting.</span>
          </div>
        </div>

        <Notice>{error}</Notice>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Sparkles className="h-3.5 w-3.5 text-ai-600" aria-hidden="true" />
            AI scores each answer. A recruiter reviews the results.
          </p>
          <button disabled={submitting} className="btn btn-primary">
            {submitting ? 'Submitting and scoring (a few seconds)...' : 'Submit answer'}
          </button>
        </div>
      </form>
    </div>
  );
}
