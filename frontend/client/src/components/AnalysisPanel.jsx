import { useState } from 'react';
import api from '../services/api';

export default function AnalysisPanel({ applicationId }) {
  const [analysis, setAnalysis] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  async function run(refresh = false) {
    setLoading(true);
    setError('');
    try {
       const url = `/analyses/application/${applicationId}${refresh ? '?refresh=true' : ''}`;
       const res = await api.post(url); setAnalysis(res.data);
    } catch (err) {
       setError(err.response?.data?.message || 'Analysis failed. Please try again.')
    } finally {
      setLoading(false);
    }
  }

  if (!analysis) {
    return (
      <div className="mt-3">
        <button onClick={() => run(false)} disabled={loading}
          className="rounded bg-indigo-600 px-3 py-1.5 text-sm text-white disabled:opacity-50">
          {loading ? 'Analyzing (can take 10-20 seconds)...' : 'Analyze resume with AI'}
        </button>
        {error && <p className="mt-2 text-sm text-red-700">{error}</p>}
      </div>
    );
  }

  const color = analysis.matchScore >= 70 ? 'text-green-700' : analysis.matchScore >= 40 ? 'text-amber-600' : 'text-red-700';

  return (
    <div className="mt-3 space-y-2 rounded-lg border border-indigo-100 bg-indigo-50/50 p-3 text-sm">
      <div className="flex items-center justify-between">
        <p className="font-medium">
          AI match score: <span className={`text-lg font-bold ${color}`}>{analysis.matchScore}/100</span>
        </p>
        <button onClick={() => run(true)} disabled={loading} className="text-xs text-indigo-600 underline">
          {loading ? 'Re-running...' : 'Re-run'}
        </button>
      </div>

      <p>{analysis.summary}</p>

      <div>
        <h3 className="font-medium">Strengths</h3>
        <ul className="list-disc pl-5">
          {(analysis?.strengths || []).map((strength, index) => (
            <li key={index}>{strength}</li>
          ))}
        </ul>
      </div>
      <div className="text-red-700">
        <h3 className="font-medium">Missing skills</h3>
        {(analysis.missingSkills || []).length > 0 ? (
          <ul className="list-disc pl-5">
            {analysis.missingSkills.map((skill, index) => (
              <li key={index}>{skill}</li>
            ))}
          </ul>
        ) : (
          <p>None found</p>
        )}
      </div>

      {error && <p className="text-red-700">{error}</p>}

      <p className="border-t pt-2 text-xs text-slate-500">
        AI suggestion based only on the resume text. It can be wrong. The hiring decision is yours.
      </p>
    </div>
  );
}
