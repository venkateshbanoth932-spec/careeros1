import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Circle,
  Clock,
  ExternalLink,
  Search,
} from 'lucide-react';
import { ROADMAP_TRACKS } from '../data/roadmapsData';
import type { RoadmapProgress } from '../types/career';

interface RoadmapsViewProps {
  initialTrackId?: string;
  roadmaps: Record<string, RoadmapProgress>;
  onToggleTopic: (trackId: string, topicId: string, trackTitle: string, topicTitle: string) => Promise<void>;
}

export const RoadmapsView: React.FC<RoadmapsViewProps> = ({
  initialTrackId,
  roadmaps,
  onToggleTopic,
}) => {
  const [selectedTrackId, setSelectedTrackId] = useState<string>(
    initialTrackId && ROADMAP_TRACKS.some((t) => t.id === initialTrackId)
      ? initialTrackId
      : ROADMAP_TRACKS[0].id
  );
  const [levelFilter, setLevelFilter] = useState<'All' | 'Beginner' | 'Intermediate' | 'Advanced'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedTopicIds, setExpandedTopicIds] = useState<Record<string, boolean>>({});
  const [busyTopicId, setBusyTopicId] = useState<string | null>(null);

  const activeTrack = useMemo(
    () => ROADMAP_TRACKS.find((t) => t.id === selectedTrackId) ?? ROADMAP_TRACKS[0],
    [selectedTrackId]
  );

  const completedSet = useMemo(
    () => new Set(roadmaps[activeTrack.id]?.completedTopicIds ?? []),
    [roadmaps, activeTrack.id]
  );

  const filteredTopics = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return activeTrack.topics.filter((topic) => {
      const levelOk = levelFilter === 'All' || topic.level === levelFilter;
      const searchOk =
        !q ||
        topic.title.toLowerCase().includes(q) ||
        topic.subtopics.some((s) => s.toLowerCase().includes(q));
      return levelOk && searchOk;
    });
  }, [activeTrack, levelFilter, searchQuery]);

  const completedCount = activeTrack.topics.filter((t) => completedSet.has(t.id)).length;
  const totalCount = activeTrack.topics.length;
  const pct = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;
  const remainingHours = activeTrack.topics
    .filter((t) => !completedSet.has(t.id))
    .reduce((sum, t) => sum + t.estimatedHours, 0);

  const toggleExpand = (topicId: string) => {
    setExpandedTopicIds((prev) => ({ ...prev, [topicId]: !prev[topicId] }));
  };

  const handleToggleComplete = async (topicId: string, topicTitle: string) => {
    setBusyTopicId(topicId);
    try {
      await onToggleTopic(activeTrack.id, topicId, activeTrack.title, topicTitle);
    } finally {
      setBusyTopicId(null);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Learning Roadmaps
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Structured beginner-to-advanced study paths across 7 core engineering domains.
          </p>
        </div>
      </div>

      {/* Track Selector Tabs */}
      <div className="flex flex-wrap gap-2">
        {ROADMAP_TRACKS.map((track) => {
          const done = roadmaps[track.id]?.completedTopicIds.length ?? 0;
          const isActive = track.id === activeTrack.id;
          return (
            <button
              key={track.id}
              type="button"
              onClick={() => setSelectedTrackId(track.id)}
              className={`px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                isActive
                  ? 'bg-indigo-600 border-indigo-600 text-white'
                  : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
              }`}
            >
              {track.shortTitle} ({done}/{track.topics.length})
            </button>
          );
        })}
      </div>

      {/* Active Track Overview Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1.5 max-w-2xl">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Target roles: {activeTrack.targetRoles.join(' · ')}
            </p>
            <h2 className="text-xl font-bold text-slate-900 dark:text-slate-50">
              {activeTrack.title}
            </h2>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              {activeTrack.summary}
            </p>
          </div>

          <div className="flex items-center gap-6 shrink-0">
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Completion</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {pct}%
              </p>
            </div>
            <div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Remaining</p>
              <p className="text-2xl font-bold font-mono tabular-nums text-slate-900 dark:text-slate-50">
                {remainingHours}h
              </p>
            </div>
          </div>
        </div>

        <div className="h-2 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
          <div
            className="h-full rounded-full bg-indigo-600 dark:bg-indigo-500 transition-all duration-300"
            style={{ width: `${pct}%` }}
          />
        </div>

        {/* Filter Bar */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start">
            {(['All', 'Beginner', 'Intermediate', 'Advanced'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => setLevelFilter(lvl)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                  levelFilter === lvl
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                }`}
              >
                {lvl}
              </button>
            ))}
          </div>

          <div className="relative w-full sm:w-64">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter topics or subtopics..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>
        </div>
      </div>

      {/* Topic List */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {filteredTopics.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No topics match your current level or search filter.
          </div>
        ) : (
          filteredTopics.map((topic, idx) => {
            const isDone = completedSet.has(topic.id);
            const isExpanded = expandedTopicIds[topic.id] ?? idx === 0;
            const isBusy = busyTopicId === topic.id;

            return (
              <div key={topic.id} className="p-5 space-y-4">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3.5 min-w-0">
                    <button
                      type="button"
                      disabled={isBusy}
                      onClick={() => handleToggleComplete(topic.id, topic.title)}
                      aria-label={`Mark ${topic.title} as ${isDone ? 'incomplete' : 'completed'}`}
                      className="mt-0.5 text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors cursor-pointer shrink-0 disabled:opacity-50"
                    >
                      {isDone ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400" />
                      ) : (
                        <Circle className="w-5 h-5" />
                      )}
                    </button>

                    <div className="space-y-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-medium text-slate-700 dark:text-slate-300">
                          {topic.level}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="inline-flex items-center gap-1 font-mono tabular-nums">
                          <Clock className="w-3 h-3" />
                          {topic.estimatedHours}h
                        </span>
                        <span aria-hidden="true">·</span>
                        <span
                          className={
                            isDone
                              ? 'text-emerald-600 dark:text-emerald-400 font-medium'
                              : 'text-slate-500 dark:text-slate-400'
                          }
                        >
                          {isDone ? 'Completed' : 'In Progress'}
                        </span>
                      </div>
                      <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                        {topic.title}
                      </h3>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleExpand(topic.id)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>{isExpanded ? 'Hide Details' : 'View Subtopics'}</span>
                    {isExpanded ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {isExpanded && (
                  <div className="pl-8 grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Key Subtopics
                      </p>
                      <ul className="space-y-1.5 text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                        {topic.subtopics.map((sub) => (
                          <li key={sub}>{sub}</li>
                        ))}
                      </ul>
                    </div>

                    <div className="space-y-2">
                      <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                        Curated Learning Resources
                      </p>
                      <div className="space-y-2">
                        {topic.resources.map((res) => (
                          <a
                            key={res.url}
                            href={res.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="flex items-center justify-between gap-2 px-3 py-2 text-xs rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950 text-slate-800 dark:text-slate-200 hover:border-indigo-400 dark:hover:border-indigo-500 transition-colors"
                          >
                            <span className="truncate font-medium">
                              {res.label} <span className="text-slate-400 font-normal">· {res.provider}</span>
                            </span>
                            <ExternalLink className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400 shrink-0" />
                          </a>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
};
