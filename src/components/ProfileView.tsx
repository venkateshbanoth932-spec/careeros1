import React, { useState } from 'react';
import { Check, Copy, LogOut, Plus, RefreshCw, Save, ShieldCheck } from 'lucide-react';
import type { UserProfile } from '../types/career';

interface ProfileViewProps {
  profile: UserProfile;
  avatarSrc: string;
  onSaveProfile: (updated: UserProfile) => Promise<void>;
  onSwitchAccount: () => Promise<void>;
  onSignOut: () => Promise<void>;
  authLoading: boolean;
}

const TARGET_ROLES = [
  'Frontend Developer',
  'Backend Developer',
  'Full Stack Developer',
  'AI / ML Engineer',
  'Data Scientist',
  'Cybersecurity Analyst',
  'Cloud / DevOps Engineer',
];

export const ProfileView: React.FC<ProfileViewProps> = ({
  profile,
  avatarSrc,
  onSaveProfile,
  onSwitchAccount,
  onSignOut,
  authLoading,
}) => {
  const [form, setForm] = useState<UserProfile>(profile);
  const [newSkill, setNewSkill] = useState('');
  const [newInterest, setNewInterest] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedOk, setSavedOk] = useState(false);
  const [copiedUid, setCopiedUid] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(profile.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.displayName.trim()) {
      setError('Display name is required.');
      return;
    }
    if (!form.educationLevel.trim()) {
      setError('Education level is required.');
      return;
    }
    setError(null);
    setSaving(true);
    try {
      await onSaveProfile(form);
      setSavedOk(true);
      setTimeout(() => setSavedOk(false), 2500);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save profile.');
    } finally {
      setSaving(false);
    }
  };

  const addSkill = () => {
    const t = newSkill.trim();
    if (!t) return;
    if (!form.skills.some((s) => s.toLowerCase() === t.toLowerCase())) {
      setForm((p) => ({ ...p, skills: [...p.skills, t.slice(0, 60)].slice(0, 40) }));
    }
    setNewSkill('');
  };

  const addInterest = () => {
    const t = newInterest.trim();
    if (!t) return;
    if (!form.interests.some((i) => i.toLowerCase() === t.toLowerCase())) {
      setForm((p) => ({ ...p, interests: [...p.interests, t.slice(0, 60)].slice(0, 15) }));
    }
    setNewInterest('');
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            My Profile
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Your Google identity, academic background, target role, and personal skills inventory.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={authLoading}
            onClick={onSwitchAccount}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer disabled:opacity-50"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Switch Google Account</span>
          </button>

          <button
            type="button"
            disabled={authLoading}
            onClick={onSignOut}
            className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-lg border border-rose-200 dark:border-rose-900 text-rose-700 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer disabled:opacity-50"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </div>

      {/* Google Account Identity Banner */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5">
        <div className="flex items-center gap-4 min-w-0">
          <img
            src={avatarSrc}
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
          />
          <div className="min-w-0 space-y-1">
            <div className="flex items-center gap-1.5 text-xs font-medium text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
              <span>Verified Google Account</span>
            </div>
            <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
              {profile.displayName}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{profile.email}</p>
          </div>
        </div>

        <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1 sm:max-w-xs w-full">
          <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400">
            Firebase User ID (UID)
          </p>
          <div className="flex items-center justify-between gap-2">
            <code className="text-xs font-mono text-slate-800 dark:text-slate-200 truncate">
              {profile.uid}
            </code>
            <button
              type="button"
              onClick={handleCopyUid}
              aria-label="Copy Firebase UID"
              className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 cursor-pointer shrink-0"
            >
              {copiedUid ? (
                <Check className="w-3.5 h-3.5 text-emerald-600" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 lg:p-8 space-y-6"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Full Name *
            </label>
            <input
              type="text"
              value={form.displayName}
              onChange={(e) => setForm((p) => ({ ...p, displayName: e.target.value }))}
              maxLength={100}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Email Address
            </label>
            <input
              type="email"
              value={form.email}
              disabled
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-950/60 text-slate-500 cursor-not-allowed"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Education Level &amp; Major *
            </label>
            <input
              type="text"
              value={form.educationLevel}
              onChange={(e) => setForm((p) => ({ ...p, educationLevel: e.target.value }))}
              maxLength={100}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              University / College
            </label>
            <input
              type="text"
              value={form.university}
              onChange={(e) => setForm((p) => ({ ...p, university: e.target.value }))}
              placeholder="e.g., Georgia Tech / IIT / State University"
              maxLength={140}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Graduation Year
            </label>
            <input
              type="text"
              value={form.graduationYear}
              onChange={(e) => setForm((p) => ({ ...p, graduationYear: e.target.value }))}
              maxLength={16}
              className="w-full px-3.5 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
          </div>

          <div className="space-y-1.5">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
              Primary Target Role
            </label>
            <select
              value={TARGET_ROLES.includes(form.targetRole) ? form.targetRole : 'Full Stack Developer'}
              onChange={(e) => setForm((p) => ({ ...p, targetRole: e.target.value }))}
              className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            >
              {TARGET_ROLES.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Skills */}
        <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Technical Skills ({form.skills.length}/40)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newSkill}
              onChange={(e) => setNewSkill(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addSkill();
                }
              }}
              placeholder="Add skill (e.g., PostgreSQL, PyTorch)"
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              type="button"
              onClick={addSkill}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.skills.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, skills: p.skills.filter((item) => item !== s) }))
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-rose-400 cursor-pointer"
              >
                <span>{s}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        </div>

        {/* Interests */}
        <div className="space-y-2.5 pt-2 border-t border-slate-200 dark:border-slate-800">
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
            Career Interests ({form.interests.length}/15)
          </label>
          <div className="flex gap-2">
            <input
              type="text"
              value={newInterest}
              onChange={(e) => setNewInterest(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addInterest();
                }
              }}
              placeholder="Add interest (e.g., Distributed Systems)"
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
            />
            <button
              type="button"
              onClick={addInterest}
              className="inline-flex items-center gap-1 px-3.5 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add</span>
            </button>
          </div>
          <div className="flex flex-wrap gap-2">
            {form.interests.map((interest) => (
              <button
                key={interest}
                type="button"
                onClick={() =>
                  setForm((p) => ({
                    ...p,
                    interests: p.interests.filter((item) => item !== interest),
                  }))
                }
                className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-rose-400 cursor-pointer"
              >
                <span>{interest}</span>
                <span aria-hidden="true">×</span>
              </button>
            ))}
          </div>
        </div>

        {error && <p className="text-xs text-rose-600 dark:text-rose-400">{error}</p>}

        <div className="pt-2 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
          >
            {savedOk ? (
              <>
                <Check className="w-4 h-4" />
                <span>Profile Saved</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving Changes...' : 'Save Profile'}</span>
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
};
