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
import { Avatar, PageHeader, Spinner } from '../components/ui';

// The body field names your PUT /auth/password route reads.
const CURRENT_FIELD = 'currentPassword';
const NEW_FIELD = 'newPassword';

export default function Profile() {
  const { setUser } = useAuth(); // lets us refresh the name shown in the navbar after saving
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
    <div className="mx-auto max-w-2xl">
      <PageHeader title="My profile" subtitle="Keep your details up to date. Recruiters see your name, headline and skills." />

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

        <form onSubmit={changePassword} className="card space-y-5 p-6">
          <h2 className="text-lg font-bold">Change password</h2>
          <div>
            <label htmlFor="current" className="label">Current password</label>
            <input id="current" className="input" type="password" autoComplete="current-password"
              value={pw.current} onChange={(e) => setPw({ ...pw, current: e.target.value })} required />
          </div>
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="next" className="label">New password</label>
              <input id="next" className="input" type="password" autoComplete="new-password" placeholder="8 or more characters"
                value={pw.next} onChange={(e) => setPw({ ...pw, next: e.target.value })} required />
            </div>
            <div>
              <label htmlFor="confirm" className="label">Repeat new password</label>
              <input id="confirm" className="input" type="password" autoComplete="new-password"
                value={pw.confirm} onChange={(e) => setPw({ ...pw, confirm: e.target.value })} required />
            </div>
          </div>

          <Notice type={pwMsg.type}>{pwMsg.text}</Notice>
          <button disabled={changing} className="btn btn-secondary">{changing ? 'Changing...' : 'Change password'}</button>
        </form>
      </div>
    </div>
  );
}
