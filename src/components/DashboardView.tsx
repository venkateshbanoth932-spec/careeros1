import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Circle,
  Compass,
  FolderGit2,
  Plus,
  Trash2,
  TrendingUp,
} from 'lucide-react';
import { ROADMAP_TRACKS } from '../data/roadmapsData';
import type {
  ActivityEntry,
  AdvisorSession,
  AssessmentAttempt,
  CareerGoal,
  NavSection,
  RecentlyViewedOpportunity,
  ResumeDocument,
  RoadmapProgress,
  SavedItem,
  UserProfile,
} from '../types/career';

interface DashboardViewProps {
  profile: UserProfile;
  avatarSrc: string;
  roadmaps: Record<string, RoadmapProgress>;
  assessments: AssessmentAttempt[];
  resume: ResumeDocument | null;
  advisorSession: AdvisorSession | null;
  savedItems: SavedItem[];
  recentlyViewed: RecentlyViewedOpportunity[];
  activities: ActivityEntry[];
  onNavigate: (section: NavSection, extraTrackId?: string) => void;
  onAddSkill: (skill: string) => Promise<void>;
  onUpdateGoals: (goals: CareerGoal[]) => Promise<void>;
}

const ROLE_SKILL_SUGGESTIONS: Record<string, string[]> = {
  'Frontend Developer': ['TypeScript', 'React', 'Tailwind CSS', 'Web Accessibility', 'Vitest', 'REST APIs'],
  'Backend Developer': ['Node.js', 'PostgreSQL', 'Redis', 'REST APIs', 'Docker', 'OAuth 2.0'],
  'Full Stack Developer': ['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'Docker', 'CI/CD'],
  'AI / ML Engineer': ['Python', 'PyTorch', 'scikit-learn', 'SQL', 'RAG & Embeddings', 'LLM Evaluation'],
  'Data Scientist': ['Python', 'SQL', 'Pandas', 'Statistics', 'A/B Testing', 'Data Visualization'],
  'Cybersecurity Analyst': ['Linux', 'OWASP Top 10', 'Networking', 'TLS & PKI', 'SIEM', 'IAM'],
  'Cloud / DevOps Engineer': ['Docker', 'Kubernetes', 'Terraform', 'Linux', 'CI/CD', 'Monitoring'],
};

export const DashboardView: React.FC<DashboardViewProps> = ({
  profile,
  avatarSrc,
  roadmaps,
  assessments,
  resume,
  advisorSession,
  savedItems,
  recentlyViewed,
  activities,
  onNavigate,
  onAddSkill,
  onUpdateGoals,
}) => {
  const [newGoalTitle, setNewGoalTitle] = useState('');
  const [newGoalDeadline, setNewGoalDeadline] = useState('2026-12-31');
  const [goalError, setGoalError] = useState<string | null>(null);
  const [savingGoal, setSavingGoal] = useState(false);

  const readinessBreakdown = useMemo(() => {
    const skillsScore = Math.min(20, Math.round(profile.skills.length * 2.5));
    const completedTopics = Object.values(roadmaps).reduce(
      (sum, r) => sum + r.completedTopicIds.length,
      0
    );
    const roadmapScore = Math.min(25, Math.round(completedTopics * 2.5));
    const avgAssess =
      assessments.length > 0
        ? assessments.reduce((sum, a) => sum + a.score, 0) / assessments.length
        : 0;
    const assessmentScore = assessments.length > 0 ? Math.min(25, Math.round((avgAssess / 100) * 25)) : 5;
    const resumeScore = resume
      ? Math.min(
          15,
          (resume.summary.length > 40 ? 5 : 0) +
            (resume.projects.length > 0 ? 5 : 0) +
            (resume.education.length > 0 ? 5 : 0)
        )
      : 0;
    const completedGoals = profile.goals.filter((g) => g.completed).length;
    const actionScore = Math.min(15, completedGoals * 4 + savedItems.length * 2);

    return [
      { label: 'Core Skills', earned: skillsScore, max: 20 },
      { label: 'Roadmap Progress', earned: roadmapScore, max: 25 },
      { label: 'Assessments', earned: assessmentScore, max: 25 },
      { label: 'Resume Readiness', earned: resumeScore, max: 15 },
      { label: 'Goals & Applications', earned: actionScore, max: 15 },
    ];
  }, [profile, roadmaps, assessments, resume, savedItems]);

  const recommendedSkills = useMemo(() => {
    const existingLower = new Set(profile.skills.map((s) => s.toLowerCase()));
    const fromAssessments = assessments.flatMap((a) => a.recommendedSkills);
    const roleMatches =
      ROLE_SKILL_SUGGESTIONS[profile.targetRole] ||
      ROLE_SKILL_SUGGESTIONS['Full Stack Developer'];
    const combined = [...fromAssessments, ...roleMatches];
    const unique: string[] = [];
    for (const s of combined) {
      if (!existingLower.has(s.toLowerCase()) && !unique.includes(s)) {
        unique.push(s);
      }
      if (unique.length >= 6) break;
    }
    return unique;
  }, [profile.skills, profile.targetRole, assessments]);

  const trackSummaries = useMemo(() => {
    return ROADMAP_TRACKS.map((track) => {
      const doneCount = roadmaps[track.id]?.completedTopicIds.length ?? 0;
      const total = track.topics.length;
      const pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;
      return { id: track.id, title: track.shortTitle, doneCount, total, pct };
    });
  }, [roadmaps]);

  const totalTopicsDone = trackSummaries.reduce((sum, t) => sum + t.doneCount, 0);
  const totalTopicsAll = trackSummaries.reduce((sum, t) => sum + t.total, 0);
  const avgAssessmentScore =
    assessments.length > 0
      ? Math.round(assessments.reduce((s, a) => s + a.score, 0) / assessments.length)
      : null;

  const handleAddGoal = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newGoalTitle.trim();
    if (trimmed.length < 3) {
      setGoalError('Enter a goal of at least 3 characters.');
      return;
    }
    if (profile.goals.length >= 20) {
      setGoalError('Maximum of 20 active goals reached. Remove completed ones first.');
      return;
    }
    setGoalError(null);
    setSavingGoal(true);
    try {
      const nextGoals: CareerGoal[] = [
        ...profile.goals,
        {
          id: `goal_${Date.now()}`,
          title: trimmed.slice(0, 120),
          deadline: newGoalDeadline || '2026-12-31',
          completed: false,
        },
      ];
      await onUpdateGoals(nextGoals);
      setNewGoalTitle('');
    } catch (err) {
      setGoalError(err instanceof Error ? err.message : 'Unable to save goal.');
    } finally {
      setSavingGoal(false);
    }
  };

  const handleToggleGoal = async (goalId: string) => {
    const nextGoals = profile.goals.map((g) =>
      g.id === goalId ? { ...g, completed: !g.completed } : g
    );
    await onUpdateGoals(nextGoals);
  };

  const handleDeleteGoal = async (goalId: string) => {
    const nextGoals = profile.goals.filter((g) => g.id !== goalId);
    await onUpdateGoals(nextGoals);
  };

  const score = profile.careerReadinessScore;
  const radius = 52;
  const circumference = 2 * Math.PI * radius;
  const strokeDashoffset = circumference - (score / 100) * circumference;

  const personalizedRecs = useMemo(() => {
    if (advisorSession?.recommendedPaths && advisorSession.recommendedPaths.length > 0) {
      return advisorSession.recommendedPaths.slice(0, 3).map((p) => ({
        title: p.title,
        subtitle: `${p.matchScore}% profile fit · ${p.salaryBand}`,
        description: p.whyItFits,
        actionLabel: 'Open Advisor Plan',
        targetSection: 'advisor' as NavSection,
        trackId: undefined as string | undefined,
      }));
    }

    const interestLower = profile.interests.map((i) => i.toLowerCase());
    const matchedTracks = ROADMAP_TRACKS.filter((t) =>
      interestLower.some(
        (int) =>
          t.title.toLowerCase().includes(int.split(' ')[0]) ||
          t.targetRoles.some((r) => r.toLowerCase() === profile.targetRole.toLowerCase())
      )
    );
    const chosen = (matchedTracks.length >= 2 ? matchedTracks : ROADMAP_TRACKS).slice(0, 3);
    return chosen.map((t) => ({
      title: t.title,
      subtitle: `${t.targetRoles[0]} · ${t.topics.length} structured modules`,
      description: t.summary,
      actionLabel: 'Open Roadmap',
      targetSection: 'roadmaps' as NavSection,
      trackId: t.id,
    }));
  }, [advisorSession, profile.interests, profile.targetRole]);

  return (
    <div className="space-y-8">
      {/* Welcome Banner + Quick Actions */}
      <section className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 lg:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <img
            src={avatarSrc}
            alt={profile.displayName}
            referrerPolicy="no-referrer"
            className="w-14 h-14 rounded-full object-cover border border-slate-200 dark:border-slate-700 shrink-0 hidden sm:block"
          />
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
              <span>{profile.educationLevel}</span>
              {profile.university && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{profile.university}</span>
                </>
              )}
              <span aria-hidden="true">·</span>
              <span>Target: {profile.targetRole}</span>
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
              Welcome back, {profile.displayName}!
            </h1>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              Track your readiness, close skill gaps with graded assessments, and move systematically
              toward internships and full-time roles.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => onNavigate('assessments')}
            className="px-4 py-2.5 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap"
          >
            Take Skill Quiz
          </button>
          <button
            type="button"
            onClick={() => onNavigate('advisor')}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer whitespace-nowrap"
          >
            <Compass className="w-4 h-4" />
            <span>Ask AI Advisor</span>
          </button>
        </div>
      </section>

      {/* Top KPI Strip */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Career Readiness</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {score}%
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {score >= 75 ? 'Interview ready' : score >= 50 ? 'Building momentum' : 'Foundation stage'}
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Roadmap Topics</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {totalTopicsDone} / {totalTopicsAll}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Across 7 career tracks
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Assessment Average</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {avgAssessmentScore !== null ? `${avgAssessmentScore}%` : '—'}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            {assessments.length} {assessments.length === 1 ? 'attempt' : 'attempts'} completed
          </p>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs font-medium text-slate-500 dark:text-slate-400">Tracked Items</p>
          <p className="mt-2 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {savedItems.length}
          </p>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Saved jobs &amp; active projects
          </p>
        </div>
      </section>

      {/* Readiness Breakdown + Learning Progress */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Career Readiness Score
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Calculated live from your profile, quizzes, resume, and roadmaps
              </p>
            </div>
          </div>

          <div className="flex items-center gap-6">
            <div className="relative w-32 h-32 shrink-0 flex items-center justify-center">
              <svg className="w-32 h-32 -rotate-90" viewBox="0 0 120 120" aria-hidden="true">
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  className="text-slate-200 dark:text-slate-800"
                />
                <circle
                  cx="60"
                  cy="60"
                  r={radius}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="10"
                  strokeLinecap="round"
                  strokeDasharray={circumference}
                  strokeDashoffset={strokeDashoffset}
                  className="text-indigo-600 dark:text-indigo-500 transition-all duration-500"
                />
              </svg>
              <div className="absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                  {score}
                </span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">/ 100</span>
              </div>
            </div>

            <div className="flex-1 space-y-3">
              {readinessBreakdown.map((item) => {
                const pct = Math.round((item.earned / item.max) * 100);
                return (
                  <div key={item.label} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-700 dark:text-slate-300 font-medium">
                        {item.label}
                      </span>
                      <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        {item.earned}/{item.max}
                      </span>
                    </div>
                    <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Learning Progress by Track
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click any domain to continue your step-by-step curriculum
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmaps')}
              className="inline-flex items-center gap-1.5 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              <span>All Roadmaps</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="space-y-3.5">
            {trackSummaries.map((track) => (
              <button
                key={track.id}
                type="button"
                onClick={() => onNavigate('roadmaps', track.id)}
                className="w-full text-left group space-y-1.5 cursor-pointer"
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                    {track.title}
                  </span>
                  <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                    {track.doneCount}/{track.total} topics · {track.pct}%
                  </span>
                </div>
                <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div
                    className="h-full rounded-full bg-emerald-600 dark:bg-emerald-500 transition-all duration-300"
                    style={{ width: `${track.pct}%` }}
                  />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Recommended Skills + Upcoming Goals */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Recommended Skills
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                High-impact skills for {profile.targetRole}
              </p>
            </div>
            <TrendingUp className="w-4 h-4 text-slate-400 shrink-0" />
          </div>

          <div className="space-y-2">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Your Current Skills ({profile.skills.length})
            </p>
            <p className="text-sm text-slate-700 dark:text-slate-300 leading-relaxed">
              {profile.skills.length > 0
                ? profile.skills.join(' · ')
                : 'No skills added yet. Add recommended skills below.'}
            </p>
          </div>

          <div className="pt-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Next Skills to Acquire
            </p>
            {recommendedSkills.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {recommendedSkills.map((skill) => (
                  <button
                    key={skill}
                    type="button"
                    onClick={() => onAddSkill(skill)}
                    className="flex items-center justify-between gap-2 px-3 py-2 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/60 text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors cursor-pointer"
                  >
                    <span className="truncate">{skill}</span>
                    <Plus className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                  </button>
                ))}
              </div>
            ) : (
              <p className="text-xs text-emerald-600 dark:text-emerald-400">
                You already cover the core recommended skills for your current role. Take an
                advanced assessment to discover specialized topics.
              </p>
            )}
          </div>
        </div>

        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Upcoming Goals
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Set weekly learning and application milestones
            </p>
          </div>

          <form onSubmit={handleAddGoal} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newGoalTitle}
              onChange={(e) => setNewGoalTitle(e.target.value)}
              placeholder="Add a milestone (e.g., Build REST API project)"
              maxLength={120}
              className="flex-1 px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <input
              type="date"
              value={newGoalDeadline}
              onChange={(e) => setNewGoalDeadline(e.target.value)}
              className="px-3 py-2 text-sm font-mono rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button
              type="submit"
              disabled={savingGoal}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-4 h-4" />
              <span>{savingGoal ? 'Adding...' : 'Add Goal'}</span>
            </button>
          </form>

          {goalError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{goalError}</p>
          )}

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {profile.goals.length === 0 ? (
              <p className="py-6 text-sm text-center text-slate-500 dark:text-slate-400">
                No goals added yet. Create your first milestone above.
              </p>
            ) : (
              profile.goals.map((goal) => (
                <div
                  key={goal.id}
                  className="py-3 flex items-center justify-between gap-4"
                >
                  <button
                    type="button"
                    onClick={() => handleToggleGoal(goal.id)}
                    className="flex items-start gap-3 text-left flex-1 min-w-0 cursor-pointer"
                  >
                    {goal.completed ? (
                      <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                    ) : (
                      <Circle className="w-5 h-5 text-slate-400 dark:text-slate-500 shrink-0 mt-0.5" />
                    )}
                    <div className="min-w-0">
                      <p
                        className={`text-sm font-medium ${
                          goal.completed
                            ? 'line-through text-slate-400 dark:text-slate-500'
                            : 'text-slate-800 dark:text-slate-200'
                        }`}
                      >
                        {goal.title}
                      </p>
                      <p className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
                        Due {goal.deadline}
                      </p>
                    </div>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteGoal(goal.id)}
                    aria-label={`Delete goal ${goal.title}`}
                    className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 transition-colors cursor-pointer shrink-0"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))
            )}
          </div>
        </div>
      </section>

      {/* Personalized Career Recommendations + Recent Activities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Personalized Career Recommendations
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {advisorSession?.recommendedPaths?.length
                  ? 'Generated by your AI Career Advisor session'
                  : 'Aligned with your education, interests, and target role'}
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('advisor')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Refine with AI
            </button>
          </div>

          <div className="divide-y divide-slate-200 dark:divide-slate-800">
            {personalizedRecs.map((rec) => (
              <div
                key={rec.title}
                className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <p className="text-xs text-indigo-600 dark:text-indigo-400 font-medium">
                    {rec.subtitle}
                  </p>
                  <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                    {rec.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed max-w-xl">
                    {rec.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate(rec.targetSection, rec.trackId)}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0 self-start sm:self-center"
                >
                  <span>{rec.actionLabel}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Recent Activities
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Live log of your assessments, study topics, and resume edits
            </p>
          </div>

          {activities.length === 0 ? (
            <div className="py-8 text-center space-y-2">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No recorded activity yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmaps')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Complete your first roadmap topic
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {activities.slice(0, 6).map((act) => (
                <div key={act.id} className="py-3 first:pt-0 last:pb-0 space-y-0.5">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {act.title}
                    </p>
                    <span className="text-[11px] uppercase tracking-wide text-slate-400 shrink-0">
                      {act.type}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {act.detail}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Saved Projects + Recently Viewed Opportunities */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Saved Projects
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Portfolio builds currently in progress or completed
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Project Studio
            </button>
          </div>

          {savedItems.filter((i) => i.itemType === 'project').length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No projects started yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('projects')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Explore skill-matched projects
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {savedItems
                .filter((i) => i.itemType === 'project')
                .slice(0, 4)
                .map((proj) => (
                  <div
                    key={proj.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                        {proj.title}
                      </p>
                      <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                        {proj.subtitle}
                      </p>
                    </div>
                    <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 capitalize shrink-0">
                      {proj.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Recently Viewed Opportunities
                </h2>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Internships and early-career portals you inspected
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer whitespace-nowrap shrink-0"
            >
              Browse Portal
            </button>
          </div>

          {recentlyViewed.length === 0 ? (
            <div className="py-6 text-center space-y-2">
              <p className="text-sm text-slate-500 dark:text-slate-400">
                No recently viewed opportunities yet.
              </p>
              <button
                type="button"
                onClick={() => onNavigate('opportunities')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Explore verified internships
              </button>
            </div>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentlyViewed.slice(0, 4).map((opp) => (
                <div
                  key={opp.id}
                  className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-800 dark:text-slate-200 truncate">
                      {opp.role}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {opp.company} ·{' '}
                      {opp.verification === 'verified' ? 'Verified Official Portal' : 'Sample Listing'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
};
