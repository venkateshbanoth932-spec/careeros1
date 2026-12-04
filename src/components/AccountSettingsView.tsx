import React, { useState } from 'react';
import {
  Check,
  Copy,
  LogOut,
  Moon,
  RefreshCw,
  ShieldCheck,
  Sun,
} from 'lucide-react';
import type { UserProfile } from '../types/career';

interface AccountSettingsViewProps {
  profile: UserProfile;
  avatarSrc: string;
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onSwitchAccount: () => Promise<void>;
  onLogout: () => Promise<void>;
  authLoading: boolean;
}

export const AccountSettingsView: React.FC<AccountSettingsViewProps> = ({
  profile,
  avatarSrc,
  darkMode,
  onToggleDarkMode,
  onSwitchAccount,
  onLogout,
  authLoading,
}) => {
  const [copiedUid, setCopiedUid] = useState(false);

  const handleCopyUid = async () => {
    try {
      await navigator.clipboard.writeText(profile.uid);
      setCopiedUid(true);
      setTimeout(() => setCopiedUid(false), 2000);
    } catch {
      // ignore clipboard errors
    }
  };

  return (
    <div className="max-w-4xl space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Account Settings
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Manage your connected Google account, session security, and display preferences.
        </p>
      </div>

      {/* Connected Google Account */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-slate-800">
          <div className="flex items-center gap-4 min-w-0">
            <img
              src={avatarSrc}
              alt={profile.displayName}
              referrerPolicy="no-referrer"
              className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0 space-y-0.5">
              <div className="flex items-center gap-2 text-xs font-medium text-emerald-700 dark:text-emerald-400">
                <ShieldCheck className="w-3.5 h-3.5 shrink-0" />
                <span>Authenticated with Google</span>
              </div>
              <h2 className="text-lg font-bold text-slate-900 dark:text-slate-50 truncate">
                {profile.displayName}
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{profile.email}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <button
              type="button"
              disabled={authLoading}
              onClick={onSwitchAccount}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Switch Google Account</span>
            </button>
            <button
              type="button"
              disabled={authLoading}
              onClick={onLogout}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg bg-rose-600 text-white hover:bg-rose-700 transition-colors cursor-pointer disabled:opacity-50"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Logout</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Firebase User ID (UID)
            </p>
            <div className="flex items-center justify-between gap-2">
              <code className="text-xs font-mono text-slate-900 dark:text-slate-100 break-all">
                {profile.uid}
              </code>
              <button
                type="button"
                onClick={handleCopyUid}
                aria-label="Copy Firebase UID"
                className="p-1.5 rounded-md border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-white dark:hover:bg-slate-800 cursor-pointer shrink-0"
              >
                {copiedUid ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          <div className="p-4 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1.5">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Data Isolation &amp; Persistence
            </p>
            <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
              Your profile, roadmaps, quiz scores, resume, and saved opportunities are stored
              privately under your UID. Logging out ends your session without deleting saved data.
            </p>
          </div>
        </div>
      </div>

      {/* Appearance Settings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Appearance Theme
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Switch between light and dark workspace surfaces.
          </p>
        </div>

        <button
          type="button"
          onClick={onToggleDarkMode}
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
        >
          {darkMode ? (
            <>
              <Sun className="w-4 h-4 text-amber-500" />
              <span>Switch to Light Mode</span>
            </>
          ) : (
            <>
              <Moon className="w-4 h-4 text-indigo-600" />
              <span>Switch to Dark Mode</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
};
