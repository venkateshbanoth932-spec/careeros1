import React, { useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  Compass,
  FileText,
  Loader2,
  Lock,
  Moon,
  ShieldCheck,
  Sun,
} from 'lucide-react';

interface LoginViewProps {
  onGoogleAuth: () => Promise<void>;
  authLoading: boolean;
  authError: string | null;
  redirectReason: string | null;
  darkMode: boolean;
  onToggleDarkMode: () => void;
}

const GoogleLogoSvg: React.FC = () => (
  <svg className="w-5 h-5 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
    <path
      fill="#4285F4"
      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
    />
    <path
      fill="#34A853"
      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
    />
    <path
      fill="#FBBC05"
      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
    />
    <path
      fill="#EA4335"
      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
    />
  </svg>
);

export const LoginView: React.FC<LoginViewProps> = ({
  onGoogleAuth,
  authLoading,
  authError,
  redirectReason,
  darkMode,
  onToggleDarkMode,
}) => {
  const [authMode, setAuthMode] = useState<'signin' | 'signup'>('signin');
  const [heroBroken, setHeroBroken] = useState(false);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col">
      <header className="border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between gap-8">
          <span className="text-xl font-bold tracking-tight font-display whitespace-nowrap shrink-0">
            CareerOS
          </span>

          <div className="hidden md:flex items-center gap-6 text-xs text-slate-500 dark:text-slate-400">
            <span className="whitespace-nowrap">AI Career Advisor</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">Skill Assessments</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">7 Learning Roadmaps</span>
            <span aria-hidden="true">·</span>
            <span className="whitespace-nowrap">Resume Builder</span>
          </div>

          <button
            type="button"
            onClick={onToggleDarkMode}
            aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
            className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-6 py-10 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
        {/* Left Auth Card */}
        <div className="lg:col-span-6 flex flex-col justify-center">
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 sm:p-8 space-y-6">
            <div className="space-y-2">
              <div className="flex items-center gap-2 text-xs font-medium text-indigo-600 dark:text-indigo-400">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Firebase Secured Workspace</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50 [text-wrap:balance]">
                {authMode === 'signin'
                  ? 'Sign in to your CareerOS dashboard'
                  : 'Create your CareerOS account'}
              </h1>
              <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                Access your personalized learning roadmaps, skill quiz scores, saved projects,
                AI advisor history, and ATS-ready resume synced securely to your Google account.
              </p>
            </div>

            {/* Sign In / Sign Up Mode Switcher */}
            <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
              <button
                type="button"
                onClick={() => setAuthMode('signin')}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  authMode === 'signin'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthMode('signup')}
                className={`py-2 text-xs font-semibold rounded-md transition-colors cursor-pointer ${
                  authMode === 'signup'
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                Sign Up
              </button>
            </div>

            {redirectReason && (
              <div className="p-3.5 rounded-lg border border-amber-200 dark:border-amber-900/70 bg-amber-50 dark:bg-amber-950/40 flex items-start gap-2.5 text-xs text-amber-800 dark:text-amber-300">
                <Lock className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{redirectReason}</span>
              </div>
            )}

            {authError && (
              <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 flex items-start gap-2.5 text-xs text-rose-700 dark:text-rose-300">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{authError}</span>
              </div>
            )}

            <div className="space-y-3">
              <button
                type="button"
                onClick={onGoogleAuth}
                disabled={authLoading}
                className="w-full flex items-center justify-center gap-3 px-5 py-3.5 text-sm font-semibold rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 hover:bg-slate-50 dark:hover:bg-slate-800/80 disabled:opacity-60 transition-colors cursor-pointer shadow-xs"
              >
                {authLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
                    <span>Connecting to Google...</span>
                  </>
                ) : (
                  <>
                    <GoogleLogoSvg />
                    <span>
                      {authMode === 'signin'
                        ? 'Continue with Google'
                        : 'Sign up with Google'}
                    </span>
                  </>
                )}
              </button>

              <p className="text-xs text-center text-slate-500 dark:text-slate-400">
                You can select or switch between any of your Google accounts in the sign-in
                window. Your CareerOS data stays private to your verified Firebase UID.
              </p>
            </div>

            <div className="pt-5 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <Compass className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>AI Advisor</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Custom career paths &amp; mentorship.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <BookOpen className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>7 Roadmaps</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Tracked topic completion &amp; quizzes.
                </p>
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900 dark:text-slate-100">
                  <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                  <span>PDF Resumes</span>
                </div>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  3 templates saved to your account.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Right Visual Workspace Frame */}
        <div className="lg:col-span-6 flex">
          <div className="w-full rounded-xl overflow-hidden border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 flex flex-col">
            {!heroBroken ? (
              <img
                src="/src/assets/images/careeros_workspace_hero_1796376268649.jpg"
                alt="Student preparing technical roadmap and resume in CareerOS"
                referrerPolicy="no-referrer"
                onError={() => setHeroBroken(true)}
                className="w-full h-72 lg:h-full object-cover min-h-[320px]"
              />
            ) : (
              <div className="w-full h-full min-h-[320px] bg-slate-100 dark:bg-slate-800 flex items-center justify-center p-8 text-center">
                <div className="space-y-2">
                  <Compass className="w-10 h-10 mx-auto text-indigo-600 dark:text-indigo-400" />
                  <p className="text-sm font-medium text-slate-700 dark:text-slate-300">
                    CareerOS Workspace
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
};
