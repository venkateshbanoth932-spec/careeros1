import React, { useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Clock,
  Plus,
  XCircle,
} from 'lucide-react';
import { ASSESSMENT_CATEGORIES } from '../data/assessmentsData';
import type { AssessmentAttempt, AssessmentCategory, NavSection } from '../types/career';

interface AssessmentsViewProps {
  attempts: AssessmentAttempt[];
  userId: string;
  userSkills: string[];
  onSaveAttempt: (attempt: AssessmentAttempt) => Promise<void>;
  onAddSkill: (skill: string) => Promise<void>;
  onNavigate: (section: NavSection, trackId?: string) => void;
}

export const AssessmentsView: React.FC<AssessmentsViewProps> = ({
  attempts,
  userId,
  userSkills,
  onSaveAttempt,
  onAddSkill,
  onNavigate,
}) => {
  const [activeCategory, setActiveCategory] = useState<AssessmentCategory | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [submitting, setSubmitting] = useState(false);
  const [completedResult, setCompletedResult] = useState<{
    attempt: AssessmentAttempt;
    category: AssessmentCategory;
    selectedAnswers: Record<string, number>;
  } | null>(null);
  const [quizError, setQuizError] = useState<string | null>(null);

  const startQuiz = (category: AssessmentCategory) => {
    setActiveCategory(category);
    setCurrentIndex(0);
    setAnswers({});
    setCompletedResult(null);
    setQuizError(null);
  };

  const handleSelectOption = (questionId: string, optionIdx: number) => {
    setAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    setQuizError(null);
  };

  const handleSubmitQuiz = async () => {
    if (!activeCategory) return;
    const unanswered = activeCategory.questions.filter((q) => answers[q.id] === undefined);
    if (unanswered.length > 0) {
      setQuizError(`Please answer all questions (${unanswered.length} remaining) before submitting.`);
      return;
    }

    setSubmitting(true);
    setQuizError(null);
    try {
      let correctCount = 0;
      const strongAreas: string[] = [];
      const weakAreas: string[] = [];

      for (const q of activeCategory.questions) {
        if (answers[q.id] === q.correctIndex) {
          correctCount += 1;
          if (!strongAreas.includes(q.topicTag)) strongAreas.push(q.topicTag);
        } else {
          if (!weakAreas.includes(q.topicTag)) weakAreas.push(q.topicTag);
        }
      }

      const filteredStrong = strongAreas.filter((area) => !weakAreas.includes(area));
      const total = activeCategory.questions.length;
      const score = Math.round((correctCount / total) * 100);
      const recommendedSkills =
        weakAreas.length > 0
          ? weakAreas
          : activeCategory.questions.slice(0, 2).map((q) => q.topicTag);

      const attempt: AssessmentAttempt = {
        id: `assess_${Date.now()}`,
        userId,
        category: activeCategory.id,
        categoryLabel: activeCategory.title,
        score,
        correctCount,
        totalQuestions: total,
        strongAreas: filteredStrong,
        weakAreas,
        recommendedSkills,
        createdAtIso: new Date().toISOString(),
      };

      await onSaveAttempt(attempt);
      setCompletedResult({
        attempt,
        category: activeCategory,
        selectedAnswers: answers,
      });
      setActiveCategory(null);
    } catch (err) {
      setQuizError(err instanceof Error ? err.message : 'Failed to submit assessment.');
    } finally {
      setSubmitting(false);
    }
  };

  const existingSkillsLower = new Set(userSkills.map((s) => s.toLowerCase()));

  // Active Quiz View
  if (activeCategory) {
    const q = activeCategory.questions[currentIndex];
    const total = activeCategory.questions.length;
    const answeredCount = Object.keys(answers).length;

    return (
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => setActiveCategory(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Exit Assessment</span>
          </button>
          <span className="text-xs font-mono tabular-nums text-slate-500 dark:text-slate-400">
            {answeredCount}/{total} answered
          </span>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 lg:p-8 space-y-6">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
              <span>{activeCategory.title}</span>
              <span className="font-mono tabular-nums">
                Question {currentIndex + 1} of {total} · {q.topicTag}
              </span>
            </div>
            <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
              <div
                className="h-full rounded-full bg-indigo-600 transition-all duration-200"
                style={{ width: `${((currentIndex + 1) / total) * 100}%` }}
              />
            </div>
          </div>

          <h2 className="text-lg font-semibold text-slate-900 dark:text-slate-50 leading-snug">
            {q.prompt}
          </h2>

          <div className="space-y-2.5">
            {q.options.map((opt, idx) => {
              const selected = answers[q.id] === idx;
              return (
                <button
                  key={opt}
                  type="button"
                  onClick={() => handleSelectOption(q.id, idx)}
                  className={`w-full text-left px-4 py-3.5 text-sm rounded-lg border transition-colors cursor-pointer flex items-start gap-3 ${
                    selected
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/40 text-slate-900 dark:text-slate-50 font-medium'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-700 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <span className="font-mono text-xs mt-0.5 text-slate-400 shrink-0">
                    {String.fromCharCode(65 + idx)}.
                  </span>
                  <span>{opt}</span>
                </button>
              );
            })}
          </div>

          {quizError && (
            <p className="text-xs text-rose-600 dark:text-rose-400">{quizError}</p>
          )}

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-4">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 disabled:opacity-40 cursor-pointer"
            >
              Previous
            </button>

            {currentIndex < total - 1 ? (
              <button
                type="button"
                onClick={() => setCurrentIndex((i) => Math.min(total - 1, i + 1))}
                className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                <span>Next Question</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmitQuiz}
                className="px-5 py-2 text-sm font-semibold rounded-lg bg-emerald-600 text-white hover:bg-emerald-700 disabled:opacity-60 cursor-pointer"
              >
                {submitting ? 'Grading...' : 'Submit Assessment'}
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Results Breakdown View
  if (completedResult) {
    const { attempt, category, selectedAnswers } = completedResult;
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={() => setCompletedResult(null)}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-100 cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Assessments</span>
          </button>
          <button
            type="button"
            onClick={() => startQuiz(category)}
            className="text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
          >
            Retake Quiz
          </button>
        </div>

        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 lg:p-8 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-200 dark:border-slate-800">
            <div className="space-y-1">
              <p className="text-xs font-medium text-indigo-600 dark:text-indigo-400">
                Assessment Completed · {attempt.categoryLabel}
              </p>
              <h2 className="text-2xl font-bold text-slate-900 dark:text-slate-50">
                You scored {attempt.score}% ({attempt.correctCount}/{attempt.totalQuestions})
              </h2>
            </div>
            <div className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300">
              <Award className="w-5 h-5 text-indigo-600 dark:text-indigo-400" />
              <span>
                {attempt.score >= 80
                  ? 'Strong Mastery'
                  : attempt.score >= 60
                    ? 'Solid Foundation'
                    : 'Needs Practice'}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-emerald-700 dark:text-emerald-400">
                Strong Areas
              </h3>
              {attempt.strongAreas.length > 0 ? (
                <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                  {attempt.strongAreas.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-slate-500 dark:text-slate-400">
                  Review the fundamentals below to build your core strengths.
                </p>
              )}
            </div>

            <div className="space-y-2">
              <h3 className="text-sm font-semibold text-amber-700 dark:text-amber-400">
                Areas to Improve
              </h3>
              {attempt.weakAreas.length > 0 ? (
                <ul className="space-y-1 text-sm text-slate-700 dark:text-slate-300 list-disc pl-4">
                  {attempt.weakAreas.map((area) => (
                    <li key={area}>{area}</li>
                  ))}
                </ul>
              ) : (
                <p className="text-sm text-emerald-600 dark:text-emerald-400">
                  Zero weak areas detected in this module.
                </p>
              )}
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex items-center justify-between gap-4">
              <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                Recommended Skills to Add &amp; Practice
              </h3>
              <button
                type="button"
                onClick={() => onNavigate('roadmaps')}
                className="text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                Open Learning Roadmaps
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {attempt.recommendedSkills.map((skill) => {
                const alreadyAdded = existingSkillsLower.has(skill.toLowerCase());
                return (
                  <button
                    key={skill}
                    type="button"
                    disabled={alreadyAdded}
                    onClick={() => onAddSkill(skill)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 disabled:opacity-50 cursor-pointer"
                  >
                    {alreadyAdded ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                    ) : (
                      <Plus className="w-3.5 h-3.5 text-indigo-600" />
                    )}
                    <span>{alreadyAdded ? `${skill} (In Profile)` : `Add ${skill}`}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Question-by-question answer review */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
          {category.questions.map((q, idx) => {
            const chosen = selectedAnswers[q.id];
            const isCorrect = chosen === q.correctIndex;
            return (
              <div key={q.id} className="p-5 space-y-2">
                <div className="flex items-start gap-2.5">
                  {isCorrect ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-600 dark:text-emerald-400 shrink-0 mt-0.5" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-600 dark:text-rose-400 shrink-0 mt-0.5" />
                  )}
                  <div className="space-y-1">
                    <p className="text-sm font-medium text-slate-900 dark:text-slate-100">
                      {idx + 1}. {q.prompt}
                    </p>
                    <p className="text-xs text-slate-600 dark:text-slate-400">
                      Your answer: <span className="font-medium">{q.options[chosen]}</span> ·
                      Correct answer:{' '}
                      <span className="font-medium text-emerald-700 dark:text-emerald-400">
                        {q.options[q.correctIndex]}
                      </span>
                    </p>
                    <p className="text-xs text-slate-500 dark:text-slate-400 leading-relaxed">
                      {q.explanation}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  // Assessment Hub View
  return (
    <div className="space-y-8">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Skill &amp; Aptitude Assessments
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Measure technical depth and quantitative aptitude, uncover weak areas, and track score
          progression over time.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {ASSESSMENT_CATEGORIES.map((cat) => {
          const pastAttempts = attempts.filter((a) => a.category === cat.id);
          const bestScore =
            pastAttempts.length > 0 ? Math.max(...pastAttempts.map((a) => a.score)) : null;

          return (
            <div
              key={cat.id}
              className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 flex flex-col justify-between gap-5"
            >
              <div className="space-y-2">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 font-mono tabular-nums">
                  <span>{cat.questions.length} questions</span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    {cat.durationMinutes} min
                  </span>
                  {bestScore !== null && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="text-emerald-600 dark:text-emerald-400 font-semibold">
                        Best {bestScore}%
                      </span>
                    </>
                  )}
                </div>
                <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {cat.title}
                </h2>
                <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                  {cat.description}
                </p>
              </div>

              <button
                type="button"
                onClick={() => startQuiz(cat)}
                className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
              >
                <span>{pastAttempts.length > 0 ? 'Retake Assessment' : 'Start Assessment'}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          );
        })}
      </div>

      {/* Assessment History Table */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
            Assessment History
          </h2>
        </div>
        {attempts.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            No assessments completed yet. Choose any module above to benchmark your readiness.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 dark:bg-slate-950 text-xs text-slate-500 dark:text-slate-400 border-b border-slate-200 dark:border-slate-800">
                <tr>
                  <th className="px-6 py-3 font-medium">Assessment</th>
                  <th className="px-6 py-3 font-medium">Strong Areas</th>
                  <th className="px-6 py-3 font-medium">Areas to Improve</th>
                  <th className="px-6 py-3 font-medium text-right">Score</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {attempts.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-6 py-3.5 font-medium text-slate-900 dark:text-slate-100">
                      {a.categoryLabel}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                      {a.strongAreas.length > 0 ? a.strongAreas.join(', ') : '—'}
                    </td>
                    <td className="px-6 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                      {a.weakAreas.length > 0 ? a.weakAreas.join(', ') : 'None'}
                    </td>
                    <td className="px-6 py-3.5 text-right font-mono tabular-nums font-semibold text-slate-900 dark:text-slate-100">
                      {a.score}% ({a.correctCount}/{a.totalQuestions})
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};
