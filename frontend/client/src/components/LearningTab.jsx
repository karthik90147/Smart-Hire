// MAIN AGENDA: the "Learning plan" tab. It gathers the missing skills from ALL your saved job-fit
// checks into one list, most-needed first. Each skill opens to show why it matters, steps, a practice
// idea and where to learn it. "Mark as learned" ticks a skill off (remembered in this browser only).
// Below the list are your saved checks, each with a delete button.
//
// Backend calls: GET /api/resume-checks/mine (passed in as `checks`), DELETE /api/resume-checks/:id

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { BookOpen, CheckCircle2, Trash2 } from 'lucide-react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notice from './Notice';
import LearningPlan from './LearningPlan';
import { EmptyState } from './ui';
import { buildLearningList, loadLearned, saveLearned } from '../utils/learning';

export default function LearningTab({ checks, onChanged }) {
  const { user } = useAuth();
  const [learned, setLearned] = useState(() => loadLearned(user?._id));
  const [error, setError] = useState('');

  const skills = buildLearningList(checks);
  const todo = skills.filter((s) => !learned.includes(s.skill.toLowerCase()));
  const done = skills.filter((s) => learned.includes(s.skill.toLowerCase()));

  function toggle(skill) {
    const key = skill.toLowerCase();
    const next = learned.includes(key) ? learned.filter((k) => k !== key) : [...learned, key];
    setLearned(next);
    saveLearned(user?._id, next);
  }

  async function remove(id) {
    setError('');
    try {
      await api.delete(`/resume-checks/${id}`);
      onChanged?.();
    } catch {
      setError('Could not delete that check');
    }
  }

  if (skills.length === 0 && checks.length === 0) {
    return (
      <EmptyState icon={BookOpen} title="No learning plan yet" action={<Link to="/profile?tab=tools" className="btn btn-primary btn-sm">Check my fit for a job</Link>}>
        Check your resume against a job. The skills you are missing, and how to learn them, will collect here.
      </EmptyState>
    );
  }

  const row = (s, isDone) => (
    <details key={s.skill} className="rounded-xl border border-line bg-white px-4 py-3">
      <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-2">
        <span className={`font-semibold ${isDone ? 'text-muted line-through' : ''}`}>{s.skill}</span>
        <span className="text-xs text-muted">Needed for {s.jobs.length} {s.jobs.length === 1 ? 'job' : 'jobs'}</span>
      </summary>
      <div className="mt-3 space-y-3">
        <LearningPlan skill={s.skill} plan={s.plan} jobs={s.jobs} />
        <button className={isDone ? 'btn btn-secondary btn-sm' : 'btn btn-soft btn-sm'} onClick={() => toggle(s.skill)}>
          <CheckCircle2 className="h-4 w-4" aria-hidden="true" /> {isDone ? 'Move back to to-learn' : 'Mark as learned'}
        </button>
      </div>
    </details>
  );

  return (
    <div className="space-y-8">
      <Notice>{error}</Notice>

      <section>
        <h2 className="mb-1 text-lg font-bold">Skills to learn <span className="text-muted">({todo.length})</span></h2>
        <p className="mb-3 text-sm text-muted">Most-needed first. After you learn one, add it to your profile skills and update your resume.</p>
        {todo.length ? <div className="space-y-2">{todo.map((s) => row(s, false))}</div>
          : <p className="text-sm text-muted">{skills.length ? 'You have ticked off every skill. Run a new job check to find the next step.' : 'None of your checked jobs showed missing skills.'}</p>}
      </section>

      {done.length > 0 && (
        <section>
          <h2 className="mb-3 text-lg font-bold">Learned <span className="text-muted">({done.length})</span></h2>
          <div className="space-y-2">{done.map((s) => row(s, true))}</div>
        </section>
      )}

      <section>
        <h2 className="mb-3 text-lg font-bold">Saved checks</h2>
        <ul className="divide-y divide-line rounded-xl border border-line bg-white">
          {checks.map((c) => (
            <li key={c._id} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm">
              <span>
                <span className="font-semibold">{c.kind === 'job_fit' ? `Fit: ${c.job?.title || 'removed job'}` : 'Resume score'}</span>
                <span className="text-muted"> · {c.resume?.fileName || 'deleted resume'} · {c.kind === 'job_fit' ? `${c.result?.matchScore}/100` : `${c.result?.overallScore}/100`}</span>
              </span>
              <button className="btn btn-danger btn-sm" onClick={() => remove(c._id)} aria-label="Delete this saved check"><Trash2 className="h-4 w-4" aria-hidden="true" /> Delete</button>
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
