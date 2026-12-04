import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  BookOpen,
  Briefcase,
  CheckCircle2,
  ClipboardCheck,
  Compass,
  FileText,
  FolderGit2,
  LayoutDashboard,
  Loader2,
  Menu,
  Moon,
  Sun,
  User as UserIcon,
  X,
} from 'lucide-react';
import { AccountSettingsView } from './components/AccountSettingsView';
import { AdvisorView } from './components/AdvisorView';
import { AssessmentsView } from './components/AssessmentsView';
import { DashboardView } from './components/DashboardView';
import { ErrorBoundary } from './components/ErrorBoundary';
import { LoginView } from './components/LoginView';
import { MyProgressView } from './components/MyProgressView';
import { OpportunitiesView } from './components/OpportunitiesView';
import { ProfileMenu } from './components/ProfileMenu';
import { ProfileView } from './components/ProfileView';
import { ProjectsView } from './components/ProjectsView';
import { ResumeBuilderView } from './components/ResumeBuilderView';
import { RoadmapsView } from './components/RoadmapsView';
import { auth, googleProvider, testFirestoreConnection } from './lib/firebase';
import {
  computeReadinessScore,
  createDefaultResume,
  ensureUserProfile,
  logUserActivity,
  recordRecentlyViewedOpportunity,
  removeSavedItem,
  saveAdvisorSession,
  saveAssessmentAttempt,
  saveResumeDocument,
  saveRoadmapProgress,
  saveUserProfile,
  subscribeUserWorkspace,
  upsertSavedItem,
} from './services/careerStore';
import type {
  ActivityEntry,
  AdvisorSession,
  AssessmentAttempt,
  CareerGoal,
  NavSection,
  OpportunityListing,
  ProjectRecommendation,
  RecentlyViewedOpportunity,
  ResumeDocument,
  RoadmapProgress,
  SavedItem,
  UserProfile,
} from './types/career';

const NAV_ITEMS: {
  id: NavSection;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { id: 'advisor', label: 'AI Career Advisor', icon: Compass },
  { id: 'assessments', label: 'Skill Assessments', icon: ClipboardCheck },
  { id: 'roadmaps', label: 'Learning Roadmaps', icon: BookOpen },
  { id: 'resume', label: 'Resume Builder', icon: FileText },
  { id: 'opportunities', label: 'Internships & Jobs', icon: Briefcase },
  { id: 'projects', label: 'Project Studio', icon: FolderGit2 },
  { id: 'profile', label: 'My Profile', icon: UserIcon },
];

const SECTION_LABELS: Record<NavSection, string> = {
  dashboard: 'Dashboard',
  advisor: 'AI Career Advisor',
  assessments: 'Skill Assessments',
  roadmaps: 'Learning Roadmaps',
  resume: 'Resume Builder',
  opportunities: 'Internships & Jobs',
  projects: 'Project Studio',
  profile: 'My Profile',
  progress: 'My Progress',
  settings: 'Account Settings',
};

const VALID_SECTIONS = new Set<NavSection>(Object.keys(SECTION_LABELS) as NavSection[]);

function parseHashSection(): { raw: string; section: NavSection | null } {
  const raw = window.location.hash.replace(/^#\/?/, '').trim().toLowerCase();
  if (!raw || raw === 'login') {
    return { raw, section: null };
  }
  if (VALID_SECTIONS.has(raw as NavSection)) {
    return { raw, section: raw as NavSection };
  }
  return { raw, section: 'dashboard' };
}

function formatAuthError(err: unknown): string {
  const code = (err as { code?: string } | undefined)?.code ?? '';
  switch (code) {
    case 'auth/popup-blocked':
      return 'Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.';
    case 'auth/popup-closed-by-user':
      return 'Google sign-in window was closed before completing authentication.';
    case 'auth/cancelled-popup-request':
      return 'Sign-in was superseded by another request. Please try again.';
    case 'auth/unauthorized-domain':
      return 'This domain is not yet authorized in Firebase Console (Authentication → Settings → Authorized domains).';
    case 'auth/network-request-failed':
      return 'Network error while connecting to Google Authentication. Check your connection and retry.';
    default:
      return err instanceof Error ? err.message : 'Unable to complete Google sign-in.';
  }
}

function CareerOSApp() {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem('careeros_theme');
      if (saved === 'dark') return true;
      if (saved === 'light') return false;
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? false;
    } catch {
      return false;
    }
  });

  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [redirectReason, setRedirectReason] = useState<string | null>(null);

  const [activeSection, setActiveSection] = useState<NavSection>(() => {
    const parsed = parseHashSection();
    return parsed.section ?? 'dashboard';
  });
  const [pendingSection, setPendingSection] = useState<NavSection | null>(() => {
    const parsed = parseHashSection();
    return parsed.section;
  });
  const [roadmapInitialTrack, setRoadmapInitialTrack] = useState<string | undefined>(undefined);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [avatarBroken, setAvatarBroken] = useState(false);

  const [cloudProfile, setCloudProfile] = useState<UserProfile | null>(null);
  const [cloudRoadmaps, setCloudRoadmaps] = useState<Record<string, RoadmapProgress>>({});
  const [cloudAssessments, setCloudAssessments] = useState<AssessmentAttempt[]>([]);
  const [cloudResume, setCloudResume] = useState<ResumeDocument | null>(null);
  const [cloudAdvisor, setCloudAdvisor] = useState<AdvisorSession | null>(null);
  const [cloudSavedItems, setCloudSavedItems] = useState<SavedItem[]>([]);
  const [cloudActivities, setCloudActivities] = useState<ActivityEntry[]>([]);
  const [cloudRecentlyViewed, setCloudRecentlyViewed] = useState<RecentlyViewedOpportunity[]>([]);
  const [cloudError, setCloudError] = useState<Error | null>(null);

  if (cloudError) {
    throw cloudError;
  }

  const clearUserState = useCallback(() => {
    setCloudProfile(null);
    setCloudRoadmaps({});
    setCloudAssessments([]);
    setCloudResume(null);
    setCloudAdvisor(null);
    setCloudSavedItems([]);
    setCloudActivities([]);
    setCloudRecentlyViewed([]);
    setAvatarBroken(false);
    setRoadmapInitialTrack(undefined);
    setMobileNavOpen(false);
  }, []);

  useEffect(() => {
    const root = document.documentElement;
    if (darkMode) {
      root.classList.add('dark');
      localStorage.setItem('careeros_theme', 'dark');
    } else {
      root.classList.remove('dark');
      localStorage.setItem('careeros_theme', 'light');
    }
  }, [darkMode]);

  useEffect(() => {
    testFirestoreConnection();
    let unsubWorkspace: (() => void) | null = null;

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      if (unsubWorkspace) {
        unsubWorkspace();
        unsubWorkspace = null;
      }

      setFirebaseUser(user);
      setAvatarBroken(false);

      if (user) {
        try {
          const initial = await ensureUserProfile(
            user.uid,
            user.displayName || 'CareerOS Student',
            user.email || 'student@careeros.app',
            user.photoURL || ''
          );
          setCloudProfile(initial);
          setAuthError(null);
          setRedirectReason(null);

          const parsed = parseHashSection();
          const targetSection = parsed.section ?? 'dashboard';
          setActiveSection(targetSection);
          setPendingSection(null);
          if (!parsed.section || parsed.raw === 'login') {
            window.location.hash = '#dashboard';
          }

          unsubWorkspace = subscribeUserWorkspace(user.uid, {
            onProfile: setCloudProfile,
            onRoadmaps: setCloudRoadmaps,
            onAssessments: setCloudAssessments,
            onResume: setCloudResume,
            onAdvisor: setCloudAdvisor,
            onSavedItems: setCloudSavedItems,
            onActivities: setCloudActivities,
            onRecentlyViewed: setCloudRecentlyViewed,
            onError: (err) => setCloudError(err),
          });
        } catch (err) {
          setAuthError(formatAuthError(err));
          clearUserState();
        } finally {
          setAuthReady(true);
        }
      } else {
        clearUserState();
        const parsed = parseHashSection();
        if (parsed.section) {
          setRedirectReason(
            `Please sign in with Google to access ${SECTION_LABELS[parsed.section]}.`
          );
        }
        if (window.location.hash !== '#login') {
          window.location.hash = '#login';
        }
        setAuthReady(true);
      }
    });

    return () => {
      unsubAuth();
      if (unsubWorkspace) unsubWorkspace();
    };
  }, [clearUserState]);

  useEffect(() => {
    const handleHashChange = () => {
      if (!authReady) return;
      const parsed = parseHashSection();
      if (!firebaseUser) {
        if (parsed.section) {
          setRedirectReason(
            `Please sign in with Google to access ${SECTION_LABELS[parsed.section]}.`
          );
          window.location.hash = '#login';
        }
      } else if (!parsed.section) {
        setActiveSection('dashboard');
        window.location.hash = '#dashboard';
      } else {
        setActiveSection(parsed.section);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, [authReady, firebaseUser]);

  const showToast = useCallback((msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  }, []);

  const handleGoogleAuth = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      const nextTarget = pendingSection ?? 'dashboard';
      setActiveSection(nextTarget);
      window.location.hash = `#${nextTarget}`;
      setRedirectReason(null);
      showToast(`Welcome back, ${result.user.displayName || 'Student'}!`);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSwitchAccount = async () => {
    const prevUid = firebaseUser?.uid;
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      if (result.user.uid !== prevUid) {
        clearUserState();
        setActiveSection('dashboard');
        window.location.hash = '#dashboard';
      }
      showToast(`Switched to ${result.user.displayName || result.user.email || 'Google account'}.`);
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = async () => {
    setAuthLoading(true);
    setAuthError(null);
    try {
      await signOut(auth);
      clearUserState();
      setActiveSection('dashboard');
      setPendingSection(null);
      setRedirectReason('You have been signed out safely. Your saved CareerOS progress remains preserved.');
      window.location.hash = '#login';
    } catch (err) {
      setAuthError(formatAuthError(err));
    } finally {
      setAuthLoading(false);
    }
  };

  const activeProfile = cloudProfile;
  const activeResume = useMemo(
    () => (activeProfile ? cloudResume ?? createDefaultResume(activeProfile) : null),
    [cloudResume, activeProfile]
  );

  const recordActivity = useCallback(
    async (type: ActivityEntry['type'], title: string, detail: string) => {
      if (!activeProfile) return;
      const entry: ActivityEntry = {
        id: `act_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        userId: activeProfile.uid,
        type,
        title,
        detail,
        createdAtIso: new Date().toISOString(),
      };
      await logUserActivity(entry);
    },
    [activeProfile]
  );

  const syncProfileReadiness = useCallback(
    async (
      nextProfile: UserProfile,
      overrides?: {
        roadmaps?: Record<string, RoadmapProgress>;
        assessments?: AssessmentAttempt[];
        resume?: ResumeDocument | null;
        savedItems?: SavedItem[];
      }
    ) => {
      const score = computeReadinessScore(
        nextProfile,
        overrides?.roadmaps ?? cloudRoadmaps,
        overrides?.assessments ?? cloudAssessments,
        overrides?.resume !== undefined ? overrides.resume : activeResume,
        overrides?.savedItems ?? cloudSavedItems
      );
      await saveUserProfile({ ...nextProfile, careerReadinessScore: score });
    },
    [cloudRoadmaps, cloudAssessments, activeResume, cloudSavedItems]
  );

  const handleSaveProfile = async (updated: UserProfile) => {
    await syncProfileReadiness(updated);
    await recordActivity('profile', 'Updated career profile', `Target role: ${updated.targetRole}`);
    showToast('Profile saved to your account.');
  };

  const handleAddSkill = async (skill: string) => {
    if (!activeProfile) return;
    if (activeProfile.skills.some((s) => s.toLowerCase() === skill.toLowerCase())) return;
    const next = {
      ...activeProfile,
      skills: [...activeProfile.skills, skill].slice(0, 40),
    };
    await syncProfileReadiness(next);
    await recordActivity('profile', `Added skill: ${skill}`, 'Readiness score recalculated');
    showToast(`Added "${skill}" to your profile.`);
  };

  const handleUpdateGoals = async (goals: CareerGoal[]) => {
    if (!activeProfile) return;
    const next = { ...activeProfile, goals };
    await syncProfileReadiness(next);
    showToast('Goals updated.');
  };

  const handleToggleRoadmapTopic = async (
    trackId: string,
    topicId: string,
    trackTitle: string,
    topicTitle: string
  ) => {
    if (!activeProfile) return;
    const current = cloudRoadmaps[trackId]?.completedTopicIds ?? [];
    const exists = current.includes(topicId);
    const nextIds = exists ? current.filter((id) => id !== topicId) : [...current, topicId];
    const nextRoadmaps = {
      ...cloudRoadmaps,
      [trackId]: {
        trackId,
        userId: activeProfile.uid,
        completedTopicIds: nextIds,
      },
    };

    await saveRoadmapProgress(activeProfile.uid, trackId, nextIds);
    await syncProfileReadiness(activeProfile, { roadmaps: nextRoadmaps });
    await recordActivity(
      'roadmap',
      exists ? `Unchecked topic in ${trackTitle}` : `Completed: ${topicTitle}`,
      `${nextIds.length} topics completed in ${trackTitle}`
    );
  };

  const handleSaveAssessmentAttempt = async (attempt: AssessmentAttempt) => {
    if (!activeProfile) return;
    const nextAssessments = [attempt, ...cloudAssessments];
    await saveAssessmentAttempt(attempt);
    await syncProfileReadiness(activeProfile, { assessments: nextAssessments });
    await recordActivity(
      'assessment',
      `Completed ${attempt.categoryLabel}`,
      `Score: ${attempt.score}% (${attempt.correctCount}/${attempt.totalQuestions})`
    );
    showToast(`Assessment saved: ${attempt.score}%`);
  };

  const handleSaveResume = async (docData: ResumeDocument) => {
    if (!activeProfile) return;
    const cleanDoc = { ...docData, userId: activeProfile.uid };
    await saveResumeDocument(cleanDoc);
    await syncProfileReadiness(activeProfile, { resume: cleanDoc });
    await recordActivity('resume', 'Updated resume', `Template: ${cleanDoc.templateId}`);
    showToast('Resume saved.');
  };

  const handleSaveAdvisorSession = async (session: AdvisorSession) => {
    if (!activeProfile) return;
    const cleanSession = { ...session, userId: activeProfile.uid };
    await saveAdvisorSession(cleanSession);
    await recordActivity(
      'advisor',
      'Consulted AI Career Advisor',
      cleanSession.recommendedPaths.length > 0
        ? `Generated ${cleanSession.recommendedPaths.length} career paths`
        : 'Updated mentor conversation'
    );
  };

  const handleApplyPathToProfile = async (targetRole: string, skillsToAdd: string[]) => {
    if (!activeProfile) return;
    const existingLower = new Set(activeProfile.skills.map((s) => s.toLowerCase()));
    const mergedSkills = [...activeProfile.skills];
    for (const s of skillsToAdd) {
      if (!existingLower.has(s.toLowerCase()) && mergedSkills.length < 40) {
        mergedSkills.push(s);
        existingLower.add(s.toLowerCase());
      }
    }
    const nextProfile = { ...activeProfile, targetRole, skills: mergedSkills };
    await syncProfileReadiness(nextProfile);
    await recordActivity(
      'advisor',
      `Set target role: ${targetRole}`,
      `Merged ${skillsToAdd.length} recommended skills`
    );
    showToast(`Target role updated to ${targetRole}.`);
  };

  const handleSaveOpportunity = async (
    opp: OpportunityListing,
    status: 'saved' | 'applied'
  ) => {
    if (!activeProfile) return;
    const item: SavedItem = {
      id: `job_${opp.id}`,
      userId: activeProfile.uid,
      itemType: 'job',
      refId: opp.id,
      title: opp.role,
      subtitle: opp.company,
      status,
    };
    const nextSaved = [...cloudSavedItems.filter((i) => i.id !== item.id), item];
    await upsertSavedItem(item);
    await syncProfileReadiness(activeProfile, { savedItems: nextSaved });
    await recordActivity(
      'opportunity',
      status === 'applied' ? `Marked applied: ${opp.role}` : `Saved role: ${opp.role}`,
      opp.company
    );
    showToast(status === 'applied' ? 'Application recorded.' : 'Opportunity saved.');
  };

  const handleViewOpportunity = async (opp: OpportunityListing) => {
    if (!activeProfile) return;
    await recordRecentlyViewedOpportunity(activeProfile.uid, {
      id: opp.id,
      company: opp.company,
      role: opp.role,
      verification: opp.verification,
    });
  };

  const handleRemoveSaved = async (itemId: string) => {
    if (!activeProfile) return;
    const nextSaved = cloudSavedItems.filter((i) => i.id !== itemId);
    await removeSavedItem(activeProfile.uid, itemId);
    await syncProfileReadiness(activeProfile, { savedItems: nextSaved });
    showToast('Removed from saved list.');
  };

  const handleSaveProjectStatus = async (
    project: ProjectRecommendation,
    status: 'in_progress' | 'completed'
  ) => {
    if (!activeProfile) return;
    const item: SavedItem = {
      id: `proj_${project.id}`,
      userId: activeProfile.uid,
      itemType: 'project',
      refId: project.id,
      title: project.title,
      subtitle: project.domain,
      status,
    };
    const nextSaved = [...cloudSavedItems.filter((i) => i.id !== item.id), item];
    await upsertSavedItem(item);
    await syncProfileReadiness(activeProfile, { savedItems: nextSaved });
    await recordActivity(
      'project',
      status === 'completed'
        ? `Completed project: ${project.title}`
        : `Started project: ${project.title}`,
      project.level
    );
    showToast(status === 'completed' ? 'Project marked completed!' : 'Project started!');
  };

  const handleAddProjectToResume = async (project: ProjectRecommendation) => {
    if (!activeResume) return;
    const alreadyExists = activeResume.projects.some(
      (p) => p.name.toLowerCase() === project.title.toLowerCase()
    );
    if (alreadyExists) {
      showToast('Project is already in your resume.');
      return;
    }
    const nextResume: ResumeDocument = {
      ...activeResume,
      projects: [
        ...activeResume.projects,
        {
          id: `proj_${Date.now()}`,
          name: project.title,
          techStack: project.technologies.join(', '),
          link: 'https://github.com/username/project',
          highlights: `${project.description} Key focus: ${project.learningObjectives[0] || ''}`,
        },
      ].slice(0, 15),
    };
    await handleSaveResume(nextResume);
    showToast('Added project to Resume Builder.');
  };

  const handleNavigate = (section: NavSection, extraTrackId?: string) => {
    if (!firebaseUser) {
      setPendingSection(section);
      setRedirectReason(`Please sign in with Google to access ${SECTION_LABELS[section]}.`);
      window.location.hash = '#login';
      return;
    }
    if (extraTrackId) setRoadmapInitialTrack(extraTrackId);
    setActiveSection(section);
    setMobileNavOpen(false);
    window.location.hash = `#${section}`;
  };

  if (!authReady) {
    return (
      <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex items-center justify-center p-6">
        <div className="flex items-center gap-3 text-sm font-medium text-slate-600 dark:text-slate-300">
          <Loader2 className="w-5 h-5 animate-spin text-indigo-600" />
          <span>Restoring your CareerOS session...</span>
        </div>
      </div>
    );
  }

  if (!firebaseUser || !activeProfile || !activeResume) {
    return (
      <LoginView
        onGoogleAuth={handleGoogleAuth}
        authLoading={authLoading}
        authError={authError}
        redirectReason={redirectReason}
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode((d) => !d)}
      />
    );
  }

  const avatarSrc =
    !avatarBroken && (activeProfile.photoURL || firebaseUser.photoURL)
      ? activeProfile.photoURL || firebaseUser.photoURL || ''
      : '/src/assets/images/avatar_student_default_1796376269633.jpg';

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex">
      {/* Mobile Sidebar Backdrop */}
      {mobileNavOpen && (
        <div
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
          onClick={() => setMobileNavOpen(false)}
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-64 bg-white dark:bg-slate-900 border-r border-slate-200 dark:border-slate-800 flex flex-col justify-between transition-transform duration-200 lg:static lg:translate-x-0 ${
          mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="p-5 space-y-6">
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => handleNavigate('dashboard')}
              className="text-xl font-bold tracking-tight font-display text-slate-900 dark:text-slate-50 cursor-pointer"
            >
              CareerOS
            </button>
            <button
              type="button"
              onClick={() => setMobileNavOpen(false)}
              className="lg:hidden p-1.5 text-slate-500 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
              aria-label="Close navigation"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1" aria-label="Primary Navigation">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activeSection === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavigate(item.id)}
                  className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-sm font-medium rounded-lg transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-indigo-600 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onClick={() => handleNavigate('profile')}
            className="w-full flex items-center gap-3 p-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors text-left cursor-pointer"
          >
            <img
              src={avatarSrc}
              alt={activeProfile.displayName}
              referrerPolicy="no-referrer"
              onError={() => setAvatarBroken(true)}
              className="w-9 h-9 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                {activeProfile.displayName}
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                {activeProfile.email}
              </p>
            </div>
          </button>
        </div>
      </aside>

      {/* Main Content Shell */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Navigation Bar */}
        <header className="sticky top-0 z-30 bg-white/95 dark:bg-slate-900/95 backdrop-blur border-b border-slate-200 dark:border-slate-800">
          <div className="px-4 lg:px-8 h-16 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <button
                type="button"
                onClick={() => setMobileNavOpen(true)}
                className="lg:hidden p-2 -ml-2 rounded-lg text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" />
              </button>
              <div className="flex items-center gap-2 text-sm min-w-0">
                <span className="text-slate-400 hidden sm:inline">CareerOS</span>
                <span className="text-slate-300 dark:text-slate-700 hidden sm:inline">/</span>
                <span className="font-semibold text-slate-900 dark:text-slate-100 truncate">
                  {SECTION_LABELS[activeSection]}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                aria-label={darkMode ? 'Switch to light mode' : 'Switch to dark mode'}
                className="p-2 rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                {darkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </button>

              <button
                type="button"
                onClick={() => handleNavigate('advisor')}
                className="hidden sm:inline-flex px-3.5 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap shrink-0"
              >
                AI Career Advisor
              </button>

              <ProfileMenu
                displayName={activeProfile.displayName}
                email={activeProfile.email}
                uid={activeProfile.uid}
                avatarSrc={avatarSrc}
                onAvatarError={() => setAvatarBroken(true)}
                onNavigate={(section) => handleNavigate(section)}
                onSwitchAccount={handleSwitchAccount}
                onLogout={handleLogout}
                authLoading={authLoading}
              />
            </div>
          </div>
        </header>

        {/* Main Viewport */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {authError && (
            <div className="mb-6 p-3.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 flex items-center justify-between gap-4 text-xs text-rose-700 dark:text-rose-300">
              <span>{authError}</span>
              <button
                type="button"
                onClick={() => setAuthError(null)}
                className="font-semibold hover:underline cursor-pointer shrink-0"
              >
                Dismiss
              </button>
            </div>
          )}

          {activeSection === 'dashboard' && (
            <DashboardView
              profile={activeProfile}
              avatarSrc={avatarSrc}
              roadmaps={cloudRoadmaps}
              assessments={cloudAssessments}
              resume={activeResume}
              advisorSession={cloudAdvisor}
              savedItems={cloudSavedItems}
              recentlyViewed={cloudRecentlyViewed}
              activities={cloudActivities}
              onNavigate={handleNavigate}
              onAddSkill={handleAddSkill}
              onUpdateGoals={handleUpdateGoals}
            />
          )}

          {activeSection === 'advisor' && (
            <AdvisorView
              profile={activeProfile}
              session={cloudAdvisor}
              onSaveSession={handleSaveAdvisorSession}
              onApplyPathToProfile={handleApplyPathToProfile}
            />
          )}

          {activeSection === 'assessments' && (
            <AssessmentsView
              attempts={cloudAssessments}
              userId={activeProfile.uid}
              userSkills={activeProfile.skills}
              onSaveAttempt={handleSaveAssessmentAttempt}
              onAddSkill={handleAddSkill}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'roadmaps' && (
            <RoadmapsView
              initialTrackId={roadmapInitialTrack}
              roadmaps={cloudRoadmaps}
              onToggleTopic={handleToggleRoadmapTopic}
            />
          )}

          {activeSection === 'resume' && (
            <ResumeBuilderView
              key={activeResume.id + activeProfile.uid}
              resume={activeResume}
              targetRole={activeProfile.targetRole}
              onSaveResume={handleSaveResume}
            />
          )}

          {activeSection === 'opportunities' && (
            <OpportunitiesView
              savedItems={cloudSavedItems}
              onSaveOpportunity={handleSaveOpportunity}
              onRemoveSaved={handleRemoveSaved}
              onViewOpportunity={handleViewOpportunity}
            />
          )}

          {activeSection === 'projects' && (
            <ProjectsView
              userSkills={activeProfile.skills}
              savedItems={cloudSavedItems}
              onSaveProjectStatus={handleSaveProjectStatus}
              onAddProjectToResume={handleAddProjectToResume}
            />
          )}

          {activeSection === 'profile' && (
            <ProfileView
              key={activeProfile.uid + activeProfile.targetRole}
              profile={activeProfile}
              avatarSrc={avatarSrc}
              onSaveProfile={handleSaveProfile}
              onSwitchAccount={handleSwitchAccount}
              onSignOut={handleLogout}
              authLoading={authLoading}
            />
          )}

          {activeSection === 'progress' && (
            <MyProgressView
              profile={activeProfile}
              roadmaps={cloudRoadmaps}
              assessments={cloudAssessments}
              savedItems={cloudSavedItems}
              recentlyViewed={cloudRecentlyViewed}
              onNavigate={handleNavigate}
            />
          )}

          {activeSection === 'settings' && (
            <AccountSettingsView
              profile={activeProfile}
              avatarSrc={avatarSrc}
              darkMode={darkMode}
              onToggleDarkMode={() => setDarkMode((d) => !d)}
              onSwitchAccount={handleSwitchAccount}
              onLogout={handleLogout}
              authLoading={authLoading}
            />
          )}
        </main>
      </div>

      {/* Transient Success Toast */}
      {toastMsg && (
        <div className="fixed bottom-5 right-5 z-50 inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 text-xs font-medium shadow-lg">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 dark:text-emerald-600 shrink-0" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <CareerOSApp />
    </ErrorBoundary>
  );
}
