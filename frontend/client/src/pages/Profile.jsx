// MAIN AGENDA: one "My profile" page.
//   Everyone sees:    Profile details (name, phone, headline, skills, experience)
//   Candidates also:  Resume tools (resume score + job fit) and Learning plan (skills to learn)
// The active tab lives in the address (?tab=tools or ?tab=learning) so links can open a tab directly.
// There is deliberately no "change password" form here any more (the server route still exists).
//
// Backend calls used:
//   GET /api/auth/me                 load the profile
//   PUT /api/auth/me                 save name, phone, headline, skills, experienceYears
//   GET /api/resume-checks/mine      saved resume checks (candidates), shared by the two extra tabs

import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/Notice';
import { Avatar, PageHeader, Spinner } from '../components/ui';
import ResumeTools from '../components/ResumeTools';
import LearningTab from '../components/LearningTab';

const TABS = [
  { id: 'details', label: 'Profile details' },
  { id: 'tools', label: 'Resume tools' },
  { id: 'learning', label: 'Learning plan' },
];

export default function Profile() {
  const { user, setUser } = useAuth();
  const [params, setParams] = useSearchParams();
  const isCandidate = user?.role === 'candidate';
  const tabs = isCandidate ? TABS : TABS.slice(0, 1);
  const requested = params.get('tab');
  const tab = tabs.some((t) => t.id === requested) ? requested : 'details';
  const [checks, setChecks] = useState([]); // lets us refresh the name shown in the navbar after saving
  const [form, setForm] = useState(null);
  const [account, setAccount] = useState({ email: '', role: '' });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);

  const loadChecks = useCallback(() => {
    if (!isCandidate) return;
    api.get('/resume-checks/mine').then((res) => setChecks(res.data)).catch(() => {});
  }, [isCandidate]);
  useEffect(() => { loadChecks(); }, [loadChecks]);

  useEffect(() => {
    api.get('/auth/me')
      .then((res) => {
        const u = res.data.user ?? res.data;
        setAccount({ email: u.email, role: u.role });
        setForm({
          name: u.name || '',
          phone: u.phone || '',
          headline: u.headline || '',
          skills: (u.skills || []).join(', '),
          experienceYears: u.experienceYears ?? 0,
        });
      })
      .catch(() => setProfileMsg({ type: 'error', text: 'Could not load your profile' }));
  }, []);

  if (!form) {
    return profileMsg.text
      ? <Notice>{profileMsg.text}</Notice>
      : <div className="grid min-h-[30vh] place-items-center"><Spinner className="h-7 w-7" /></div>;
  }

  // One handler for every input: the input's `name` matches the key in `form`.
  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function saveProfile(e) {
    e.preventDefault();
    setSaving(true);
    setProfileMsg({ type: '', text: '' });
    try {
      const payload = {
        name: form.name.trim(),
        phone: form.phone.trim(),
        headline: form.headline.trim(),
        // The input is "React, Node" (a string) but the server wants ["React", "Node"] (an array).
        skills: form.skills.split(',').map((s) => s.trim()).filter(Boolean),
        experienceYears: Number(form.experienceYears) || 0,
      };
      const res = await api.put('/auth/me', payload);
      const updated = res.data.user ?? res.data;
      if (typeof setUser === 'function') setUser((prev) => ({ ...prev, ...updated }));
      setProfileMsg({ type: 'success', text: 'Profile saved' });
    } catch (err) {
      setProfileMsg({ type: 'error', text: err.response?.data?.message || 'Could not save your profile' });
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className={`mx-auto ${tab === 'details' ? 'max-w-2xl' : 'max-w-3xl'}`}>
      <PageHeader
        title="My profile"
        subtitle={isCandidate ? 'Your details, resume checks and what to learn next.' : 'Keep your details up to date.'}
      />

      {tabs.length > 1 && (
        <div role="tablist" aria-label="Profile sections" className="mb-6 flex gap-1 overflow-x-auto border-b border-line">
          {tabs.map((t) => (
            <button
              key={t.id} role="tab" id={`tab-${t.id}`} aria-selected={tab === t.id} aria-controls={`panel-${t.id}`}
              onClick={() => setParams(t.id === 'details' ? {} : { tab: t.id })}
              className={`-mb-px whitespace-nowrap border-b-2 px-4 py-2.5 text-sm font-semibold ${
                tab === t.id ? 'border-brand-600 text-brand-700' : 'border-transparent text-muted hover:text-ink'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      )}

      <div role="tabpanel" id={`panel-${tab}`} aria-labelledby={`tab-${tab}`}>
        {tab === 'details' && (
          <div className="space-y-6">
        <form onSubmit={saveProfile} className="card space-y-5 p-6">
          <div className="flex items-center gap-4 border-b border-line pb-5">
            <Avatar name={form.name} className="h-14 w-14 text-lg" />
            <div>
              <p className="font-bold">{account.email}</p>
              <p className="text-sm capitalize text-muted">{account.role}</p>
            </div>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">Name</label>
              <input id="name" className="input" name="name" value={form.name} onChange={handleChange} required />
            </div>
            <div>
              <label htmlFor="phone" className="label">Phone</label>
              <input id="phone" className="input" name="phone" value={form.phone} onChange={handleChange} />
            </div>
          </div>
          <div>
            <label htmlFor="headline" className="label">Headline</label>
            <input id="headline" className="input" name="headline" placeholder="e.g. MERN developer" value={form.headline} onChange={handleChange} />
          </div>
          <div className="grid gap-5 sm:grid-cols-[1fr_160px]">
            <div>
              <label htmlFor="skills" className="label">Skills</label>
              <input id="skills" className="input" name="skills" value={form.skills} onChange={handleChange} />
              <p className="mt-1.5 text-xs text-muted">Separate skills with commas.</p>
            </div>
            <div>
              <label htmlFor="experienceYears" className="label">Years of experience</label>
              <input id="experienceYears" className="input" type="number" min="0" max="60" name="experienceYears" value={form.experienceYears} onChange={handleChange} />
            </div>
          </div>

          <Notice type={profileMsg.type}>{profileMsg.text}</Notice>
          <button disabled={saving} className="btn btn-primary">{saving ? 'Saving...' : 'Save profile'}</button>
        </form>
          </div>
        )}
        {tab === 'tools' && <ResumeTools onChanged={loadChecks} />}
        {tab === 'learning' && <LearningTab checks={checks} onChanged={loadChecks} />}
      </div>
    </div>
  );
}
