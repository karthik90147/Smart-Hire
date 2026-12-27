// MAIN AGENDA: let any logged-in user edit their own profile and change their password.
//
// Backend calls used:
//   GET /api/auth/me        load the current profile
//   PUT /api/auth/me        save name, phone, headline, skills, experienceYears
//                           (the server whitelists these fields, so role/email can never be changed)
//   PUT /api/auth/password  change password (needs the current one)
//
// Email and role are shown but not editable: the server would ignore them anyway.

import { useEffect, useState } from 'react';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';
import Notice from '../components/Notice';

// The body field names your PUT /auth/password route reads. Change here if yours differ.
const CURRENT_FIELD = 'currentPassword';
const NEW_FIELD = 'newPassword';

const input = 'w-full rounded border border-slate-300 p-2';

export default function Profile() {
  const { setUser } = useAuth(); // setUser exists only if your AuthContext shares it (optional)
  const [form, setForm] = useState(null);
  const [account, setAccount] = useState({ email: '', role: '' });
  const [pw, setPw] = useState({ current: '', next: '', confirm: '' });
  const [profileMsg, setProfileMsg] = useState({ type: '', text: '' });
  const [pwMsg, setPwMsg] = useState({ type: '', text: '' });
  const [saving, setSaving] = useState(false);
  const [changing, setChanging] = useState(false);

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

  if (!form) return profileMsg.text ? <Notice>{profileMsg.text}</Notice> : <p>Loading...</p>;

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

  async function changePassword(e) {
    e.preventDefault();
    setPwMsg({ type: '', text: '' });
    // Quick checks for a friendly message. The server checks again.
    if (pw.next.length < 8) return setPwMsg({ type: 'error', text: 'The new password must be at least 8 characters.' });
    if (pw.next !== pw.confirm) return setPwMsg({ type: 'error', text: 'The two new passwords do not match.' });

    setChanging(true);
    try {
      await api.put('/auth/password', { [CURRENT_FIELD]: pw.current, [NEW_FIELD]: pw.next });
      setPw({ current: '', next: '', confirm: '' });
      setPwMsg({ type: 'success', text: 'Password changed' });
    } catch (err) {
      setPwMsg({ type: 'error', text: err.response?.data?.message || 'Could not change the password' });
    } finally {
      setChanging(false);
    }
  }

  return (
    <div className="mx-auto max-w-xl space-y-8">
      <section>
        <h1 className="mb-2 text-xl font-semibold">My profile</h1>
        <form onSubmit={saveProfile} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <p className="text-sm text-slate-500">
            {account.email} · <span className="capitalize">{account.role}</span>
          </p>

          <label className="block text-sm">Name
            <input className={input} name="name" value={form.name} onChange={handleChange} required />
          </label>
          <label className="block text-sm">Phone
            <input className={input} name="phone" value={form.phone} onChange={handleChange} />
          </label>
          <label className="block text-sm">Headline
            <input className={input} name="headline" placeholder="e.g. MERN developer" value={form.headline} onChange={handleChange} />
          </label>
          <label className="block text-sm">Skills (comma separated)
            <input className={input} name="skills" value={form.skills} onChange={handleChange} />
          </label>
          <label className="block text-sm">Years of experience
            <input className={input} type="number" min="0" max="60" name="experienceYears" value={form.experienceYears} onChange={handleChange} />
          </label>

          <Notice type={profileMsg.type}>{profileMsg.text}</Notice>
          <button disabled={saving} className="rounded bg-indigo-600 px-4 py-2 text-white disabled:opacity-50">
            {saving ? 'Saving...' : 'Save profile'}
          </button>
        </form>
      </section>

      <section>
        <h2 className="mb-2 text-lg font-semibold">Change password</h2>
        <form onSubmit={changePassword} className="space-y-3 rounded-xl border border-slate-200 bg-white p-4">
          <input className={input} type="password" placeholder="Current password" autoComplete="current-password"
            value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
          <input className={input} type="password" placeholder="New password (8+ characters)" autoComplete="new-password"
            value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required />
          <input className={input} type="password" placeholder="Repeat new password" autoComplete="new-password"
            value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />

          <Notice type={pwMsg.type}>{pwMsg.text}</Notice>
          <button disabled={changing} className="rounded bg-slate-800 px-4 py-2 text-white disabled:opacity-50">
            {changing ? 'Changing...' : 'Change password'}
          </button>
        </form>
      </section>
    </div>
  );
}
