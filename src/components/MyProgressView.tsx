import React from 'react';
import { ArrowRight, Award, BookOpen, Briefcase, FolderGit2 } from 'lucide-react';
import { ROADMAP_TRACKS } from '../data/roadmapsData';
import type {
  AssessmentAttempt,
  NavSection,
  RecentlyViewedOpportunity,
  RoadmapProgress,
  SavedItem,
  UserProfile,
} from '../types/career';

interface MyProgressViewProps {
  profile: UserProfile;
  roadmaps: Record<string, RoadmapProgress>;
  assessments: AssessmentAttempt[];
  savedItems: SavedItem[];
  recentlyViewed: RecentlyViewedOpportunity[];
  onNavigate: (section: NavSection, extraTrackId?: string) => void;
}

export const MyProgressView: React.FC<MyProgressViewProps> = ({
  profile,
  roadmaps,
  assessments,
  savedItems,
  recentlyViewed,
  onNavigate,
}) => {
  const savedProjects = savedItems.filter((item) => item.itemType === 'project');
  const savedJobs = savedItems.filter((item) => item.itemType === 'job');

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            My Progress
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Individual summary of {profile.displayName}&apos;s roadmaps, quiz scores, saved
            projects, and opportunity history.
          </p>
        </div>

        <button
          type="button"
          onClick={() => onNavigate('dashboard')}
          className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer self-start sm:self-auto"
        >
          <span>Back to Dashboard</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Top Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Readiness Score</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {profile.careerReadinessScore}%
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Assessments Taken</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {assessments.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Saved Projects</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {savedProjects.length}
          </p>
        </div>
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5">
          <p className="text-xs text-slate-500 dark:text-slate-400">Saved / Applied Jobs</p>
          <p className="mt-1.5 text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
            {savedJobs.length}
          </p>
        </div>
      </div>

      {/* Roadmaps + Assessments */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Personal Learning Roadmaps
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('roadmaps')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Open Roadmaps
            </button>
          </div>

          <div className="space-y-3">
            {ROADMAP_TRACKS.map((track) => {
              const done = roadmaps[track.id]?.completedTopicIds.length ?? 0;
              const pct = track.topics.length > 0 ? Math.round((done / track.topics.length) * 100) : 0;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => onNavigate('roadmaps', track.id)}
                  className="w-full text-left space-y-1.5 cursor-pointer group"
                >
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-medium text-slate-800 dark:text-slate-200 group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                      {track.title}
                    </span>
                    <span className="font-mono tabular-nums text-slate-500 dark:text-slate-400">
                      {done}/{track.topics.length} · {pct}%
                    </span>
                  </div>
                  <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Award className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Skill Assessment Scores
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('assessments')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Take Quiz
            </button>
          </div>

          {assessments.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No skill assessments completed yet.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {assessments.slice(0, 6).map((a) => (
                <div key={a.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {a.categoryLabel}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      Strong: {a.strongAreas.join(', ') || '—'}
                    </p>
                  </div>
                  <span className="font-mono tabular-nums text-sm font-semibold text-slate-900 dark:text-slate-100 shrink-0">
                    {a.score}%
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Saved Projects + Recently Viewed Opportunities */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FolderGit2 className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Saved Projects
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('projects')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Project Studio
            </button>
          </div>

          {savedProjects.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No saved or started projects yet. Start a recommended project to track it here.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {savedProjects.map((proj) => (
                <div key={proj.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {proj.title}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {proj.subtitle}
                    </p>
                  </div>
                  <span className="text-xs font-medium text-indigo-600 dark:text-indigo-400 shrink-0 capitalize">
                    {proj.status.replace('_', ' ')}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-6 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Recently Viewed Opportunities
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('opportunities')}
              className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
            >
              Browse Portal
            </button>
          </div>

          {recentlyViewed.length === 0 ? (
            <p className="py-6 text-sm text-slate-500 dark:text-slate-400">
              No opportunities viewed yet. Explore the Internship &amp; Job Portal to track roles.
            </p>
          ) : (
            <div className="divide-y divide-slate-200 dark:divide-slate-800">
              {recentlyViewed.map((opp) => (
                <div key={opp.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100 truncate">
                      {opp.role}
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                      {opp.company} · {opp.verification === 'verified' ? 'Verified Official Portal' : 'Sample Listing'}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
