import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronDown,
  LogOut,
  RefreshCw,
  Settings,
  TrendingUp,
  User as UserIcon,
} from 'lucide-react';
import type { NavSection } from '../types/career';

interface ProfileMenuProps {
  displayName: string;
  email: string;
  uid: string;
  avatarSrc: string;
  onAvatarError: () => void;
  onNavigate: (section: NavSection) => void;
  onSwitchAccount: () => Promise<void>;
  onLogout: () => Promise<void>;
  authLoading: boolean;
}

export const ProfileMenu: React.FC<ProfileMenuProps> = ({
  displayName,
  email,
  uid,
  avatarSrc,
  onAvatarError,
  onNavigate,
  onSwitchAccount,
  onLogout,
  authLoading,
}) => {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, []);

  const handleSelectNav = (section: NavSection) => {
    setOpen(false);
    onNavigate(section);
  };

  return (
    <div className="relative" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="menu"
        className="inline-flex items-center gap-2.5 pl-1.5 pr-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer max-w-[220px]"
      >
        <img
          src={avatarSrc}
          alt={displayName}
          referrerPolicy="no-referrer"
          onError={onAvatarError}
          className="w-7 h-7 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
        />
        <span className="hidden sm:inline text-xs font-semibold text-slate-800 dark:text-slate-100 truncate">
          {displayName}
        </span>
        <ChevronDown
          className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
            open ? 'rotate-180' : ''
          }`}
        />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 mt-2 w-64 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 shadow-lg py-2 z-50"
        >
          <div className="px-4 py-2.5 border-b border-slate-200 dark:border-slate-800 space-y-0.5">
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
              {displayName}
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{email}</p>
            <p className="text-[11px] font-mono text-slate-400 truncate">
              UID: {uid.slice(0, 14)}...
            </p>
          </div>

          <div className="py-1">
            <button
              type="button"
              role="menuitem"
              onClick={() => handleSelectNav('profile')}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
            >
              <UserIcon className="w-4 h-4 text-slate-400 shrink-0" />
              <span>My Profile</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleSelectNav('progress')}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
            >
              <TrendingUp className="w-4 h-4 text-slate-400 shrink-0" />
              <span>My Progress</span>
            </button>

            <button
              type="button"
              role="menuitem"
              onClick={() => handleSelectNav('settings')}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
            >
              <Settings className="w-4 h-4 text-slate-400 shrink-0" />
              <span>Account Settings</span>
            </button>
          </div>

          <div className="pt-1 border-t border-slate-200 dark:border-slate-800">
            <button
              type="button"
              role="menuitem"
              disabled={authLoading}
              onClick={async () => {
                setOpen(false);
                await onSwitchAccount();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left disabled:opacity-50"
            >
              <RefreshCw className="w-4 h-4 shrink-0" />
              <span>Switch Google Account</span>
            </button>

            <button
              type="button"
              role="menuitem"
              disabled={authLoading}
              onClick={async () => {
                setOpen(false);
                await onLogout();
              }}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer text-left disabled:opacity-50"
            >
              <LogOut className="w-4 h-4 shrink-0" />
              <span>Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
