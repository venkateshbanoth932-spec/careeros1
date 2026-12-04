import React, { useMemo, useState } from 'react';
import { CheckCircle2, Clock, FolderGit2, Play } from 'lucide-react';
import { PROJECT_RECOMMENDATIONS } from '../data/projectsData';
import type { ProjectRecommendation, SavedItem } from '../types/career';

interface ProjectsViewProps {
  userSkills: string[];
  savedItems: SavedItem[];
  onSaveProjectStatus: (
    project: ProjectRecommendation,
    status: 'in_progress' | 'completed'
  ) => Promise<void>;
  onAddProjectToResume: (project: ProjectRecommendation) => Promise<void>;
}

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  userSkills,
  savedItems,
  onSaveProjectStatus,
  onAddProjectToResume,
}) => {
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [matchedOnly, setMatchedOnly] = useState(false);
  const [addedToResumeId, setAddedToResumeId] = useState<string | null>(null);

  const userSkillsLower = useMemo(
    () => new Set(userSkills.map((s) => s.toLowerCase())),
    [userSkills]
  );

  const savedByRef = useMemo(() => {
    const map: Record<string, SavedItem> = {};
    for (const item of savedItems) {
      if (item.itemType === 'project') map[item.refId] = item;
    }
    return map;
  }, [savedItems]);

  const enrichedProjects = useMemo(() => {
    return PROJECT_RECOMMENDATIONS.map((proj) => {
      const matchedCount = proj.technologies.filter((t) =>
        userSkillsLower.has(t.toLowerCase())
      ).length;
      const matchPct = Math.round((matchedCount / proj.technologies.length) * 100);
      return { ...proj, matchedCount, matchPct };
    })
      .filter((p) => (levelFilter === 'All' ? true : p.level === levelFilter))
      .filter((p) => (matchedOnly ? p.matchedCount > 0 : true))
      .sort((a, b) => b.matchPct - a.matchPct);
  }, [levelFilter, matchedOnly, userSkillsLower]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Project Recommendations
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Portfolio-grade projects ranked by your current skills across beginner, intermediate, and
          advanced tiers.
        </p>
      </div>

      {/* Controls */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
          {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
            <button
              key={lvl}
              type="button"
              onClick={() => setLevelFilter(lvl)}
              className={`px-3.5 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                levelFilter === lvl
                  ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              {lvl}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setMatchedOnly((v) => !v)}
          className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
            matchedOnly
              ? 'border-indigo-600 bg-indigo-600 text-white'
              : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
          }`}
        >
          {matchedOnly ? 'Showing Skill-Matched Only' : 'Filter: Matched to My Skills'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {enrichedProjects.map((proj) => {
          const saved = savedByRef[proj.id];
          const isCompleted = saved?.status === 'completed';
          const isInProgress = saved?.status === 'in_progress';
          const wasAddedToResume = addedToResumeId === proj.id;

          return (
            <div
              key={proj.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span>
                    {proj.level} <span aria-hidden="true">·</span> {proj.domain}{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                      <Clock className="w-3 h-3" />
                      {proj.estimatedHours}h
                    </span>
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-indigo-600 dark:text-indigo-400">
                    {proj.matchPct}% Skill Match
                  </span>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100">
                    {proj.title}
                  </h2>
                  <p className="mt-1.5 text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                    {proj.description}
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Technologies
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {proj.technologies.join(' · ')}
                  </p>
                </div>

                <div className="space-y-1.5">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Learning Objectives
                  </p>
                  <ul className="list-disc pl-4 space-y-1 text-xs text-slate-600 dark:text-slate-400">
                    {proj.learningObjectives.map((obj) => (
                      <li key={obj}>{obj}</li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-1">
                  <p className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Portfolio Deliverables
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {proj.deliverables.join(' · ')}
                  </p>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() =>
                    onSaveProjectStatus(proj, isInProgress ? 'completed' : 'in_progress')
                  }
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                    isCompleted
                      ? 'bg-emerald-600 text-white'
                      : isInProgress
                        ? 'bg-indigo-600 text-white hover:bg-indigo-700'
                        : 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  {isCompleted ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Completed</span>
                    </>
                  ) : isInProgress ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Mark Completed</span>
                    </>
                  ) : (
                    <>
                      <Play className="w-3.5 h-3.5" />
                      <span>Start Project</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={async () => {
                    await onAddProjectToResume(proj);
                    setAddedToResumeId(proj.id);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <FolderGit2 className="w-3.5 h-3.5" />
                  <span>{wasAddedToResume ? 'Added to Resume' : 'Add to Resume'}</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
