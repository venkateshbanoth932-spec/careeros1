import React, { useState } from 'react';
import {
  ArrowRight,
  Compass,
  Loader2,
  MessageSquare,
  Send,
  Sparkles,
} from 'lucide-react';
import type {
  AdvisorMessage,
  AdvisorSession,
  RecommendedCareerPath,
  UserProfile,
} from '../types/career';

interface AdvisorViewProps {
  profile: UserProfile;
  session: AdvisorSession | null;
  onSaveSession: (session: AdvisorSession) => Promise<void>;
  onApplyPathToProfile: (targetRole: string, skillsToAdd: string[]) => Promise<void>;
}

const STARTER_QUESTIONS = [
  'What projects should I build in the next 6 weeks to stand out for internships?',
  'How should I structure my preparation between DSA and full-stack development?',
  'Give me a step-by-step 30-day interview prep checklist for entry-level roles.',
  'Which cloud or AI skills pair best with my current background?',
];

export const AdvisorView: React.FC<AdvisorViewProps> = ({
  profile,
  session,
  onSaveSession,
  onApplyPathToProfile,
}) => {
  const [activeTab, setActiveTab] = useState<'discover' | 'chat'>('discover');
  const [educationInput, setEducationInput] = useState(
    session?.educationContext || `${profile.educationLevel}${profile.university ? ` at ${profile.university}` : ''}`
  );
  const [interestsInput, setInterestsInput] = useState(
    session?.interestsContext || profile.interests.join(', ')
  );
  const [skillsInput, setSkillsInput] = useState(profile.skills.join(', '));
  const [goalQuestion, setGoalQuestion] = useState('');
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [discoverySummary, setDiscoverySummary] = useState<string>('');
  const [recommendedPaths, setRecommendedPaths] = useState<RecommendedCareerPath[]>(
    session?.recommendedPaths ?? []
  );
  const [immediateSteps, setImmediateSteps] = useState<string[]>([]);
  const [appliedPathId, setAppliedPathId] = useState<string | null>(null);

  const [messages, setMessages] = useState<AdvisorMessage[]>(
    session?.messages?.length
      ? session.messages
      : [
          {
            role: 'assistant',
            content: `Hello ${profile.displayName}. I am your CareerOS Advisor. Ask me anything about choosing a career track, prioritizing skills, preparing for technical interviews, or structuring a 30-day study plan.`,
            timestamp: new Date().toISOString(),
          },
        ]
  );
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);

  const handleDiscoverSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!educationInput.trim()) {
      setDiscoverError('Please enter your current education level or degree.');
      return;
    }
    if (!interestsInput.trim()) {
      setDiscoverError('Please share at least one area of interest.');
      return;
    }

    setDiscoverLoading(true);
    setDiscoverError(null);
    try {
      const parsedInterests = interestsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const parsedSkills = skillsInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const res = await fetch('/api/advisor/discover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          educationLevel: educationInput.trim(),
          university: profile.university,
          graduationYear: profile.graduationYear,
          targetRole: profile.targetRole,
          interests: parsedInterests,
          skills: parsedSkills,
          goalStatement: goalQuestion.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to generate career recommendations.');
      }

      const paths: RecommendedCareerPath[] = Array.isArray(data.recommendedPaths)
        ? data.recommendedPaths
        : [];
      setDiscoverySummary(data.summary || '');
      setRecommendedPaths(paths);
      setImmediateSteps(Array.isArray(data.immediateNextSteps) ? data.immediateNextSteps : []);

      await onSaveSession({
        id: session?.id || 'latest',
        userId: profile.uid,
        title: `${profile.targetRole} Career Discovery`,
        educationContext: educationInput.trim(),
        interestsContext: interestsInput.trim(),
        messages,
        recommendedPaths: paths,
      });
    } catch (err) {
      setDiscoverError(err instanceof Error ? err.message : 'Unable to contact AI Advisor.');
    } finally {
      setDiscoverLoading(false);
    }
  };

  const sendChatMessage = async (textOverride?: string) => {
    const content = (textOverride ?? chatInput).trim();
    if (!content) return;

    const userMsg: AdvisorMessage = {
      role: 'user',
      content,
      timestamp: new Date().toISOString(),
    };
    const nextMessages = [...messages, userMsg];
    setMessages(nextMessages);
    if (!textOverride) setChatInput('');
    setChatLoading(true);
    setChatError(null);

    try {
      const res = await fetch('/api/advisor/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: nextMessages,
          userContext: {
            displayName: profile.displayName,
            educationLevel: educationInput || profile.educationLevel,
            targetRole: profile.targetRole,
            skills: profile.skills,
            interests: profile.interests,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI Advisor could not generate a response.');
      }

      const assistantMsg: AdvisorMessage = {
        role: 'assistant',
        content: data.reply || 'No response received.',
        timestamp: new Date().toISOString(),
      };
      const updated = [...nextMessages, assistantMsg];
      setMessages(updated);

      await onSaveSession({
        id: session?.id || 'latest',
        userId: profile.uid,
        title: session?.title || `${profile.targetRole} Guidance`,
        educationContext: educationInput.trim(),
        interestsContext: interestsInput.trim(),
        messages: updated,
        recommendedPaths,
      });
    } catch (err) {
      setChatError(err instanceof Error ? err.message : 'Failed to send message.');
    } finally {
      setChatLoading(false);
    }
  };

  const handleApplyRole = async (path: RecommendedCareerPath) => {
    await onApplyPathToProfile(path.title, path.coreTechnologies);
    setAppliedPathId(path.id || path.title);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            AI Career Advisor
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Discover tailored career tracks, custom roadmaps, and step-by-step mentorship powered by
            Gemini.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800 self-start">
          <button
            type="button"
            onClick={() => setActiveTab('discover')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'discover'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <Compass className="w-3.5 h-3.5" />
            <span>Path &amp; Roadmap Generator</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
              activeTab === 'chat'
                ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
            }`}
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Career Mentor Chat</span>
          </button>
        </div>
      </div>

      {activeTab === 'discover' ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <form
            onSubmit={handleDiscoverSubmit}
            className="lg:col-span-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
          >
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Tell the Advisor About Your Background
            </h2>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Education &amp; Major
              </label>
              <input
                type="text"
                value={educationInput}
                onChange={(e) => setEducationInput(e.target.value)}
                placeholder="e.g., 3rd Year B.Tech Computer Science"
                maxLength={140}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Areas of Interest (comma-separated)
              </label>
              <input
                type="text"
                value={interestsInput}
                onChange={(e) => setInterestsInput(e.target.value)}
                placeholder="e.g., Web Apps, Machine Learning, Cloud Security"
                maxLength={240}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Current Technical Skills (comma-separated)
              </label>
              <input
                type="text"
                value={skillsInput}
                onChange={(e) => setSkillsInput(e.target.value)}
                placeholder="e.g., Python, React, SQL, Git"
                maxLength={300}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-medium text-slate-700 dark:text-slate-300">
                Specific Career Goal or Question
              </label>
              <textarea
                rows={3}
                value={goalQuestion}
                onChange={(e) => setGoalQuestion(e.target.value)}
                placeholder="e.g., I want to land a Summer 2027 SWE or AI internship within 4 months."
                maxLength={500}
                className="w-full px-3.5 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            {discoverError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{discoverError}</p>
            )}

            <button
              type="submit"
              disabled={discoverLoading}
              className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-60 transition-colors cursor-pointer"
            >
              {discoverLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Analyzing Profile &amp; Building Roadmaps...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  <span>Generate Personalized Career Plan</span>
                </>
              )}
            </button>
          </form>

          <div className="lg:col-span-7 space-y-5">
            {recommendedPaths.length === 0 ? (
              <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-8 text-center space-y-2">
                <Compass className="w-8 h-8 mx-auto text-indigo-600 dark:text-indigo-400" />
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  Ready to Map Your Career Path
                </h3>
                <p className="text-sm text-slate-600 dark:text-slate-400 max-w-md mx-auto">
                  Submit your education, interests, and skills on the left to receive 3 ranked career
                  tracks, required technologies, and phased learning roadmaps.
                </p>
              </div>
            ) : (
              <>
                {discoverySummary && (
                  <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-5 space-y-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                      Advisor Assessment
                    </h3>
                    <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                      {discoverySummary}
                    </p>
                    {immediateSteps.length > 0 && (
                      <div className="pt-2 space-y-1">
                        <p className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                          Immediate Action Plan
                        </p>
                        <ul className="list-disc pl-4 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                          {immediateSteps.map((step) => (
                            <li key={step}>{step}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                )}

                {recommendedPaths.map((path) => {
                  const key = path.id || path.title;
                  const isApplied = appliedPathId === key;
                  return (
                    <div
                      key={key}
                      className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <p className="text-xs font-mono tabular-nums text-indigo-600 dark:text-indigo-400 font-semibold">
                            {path.matchScore}% Fit · {path.salaryBand}
                          </p>
                          <h3 className="text-lg font-bold text-slate-900 dark:text-slate-50">
                            {path.title}
                          </h3>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleApplyRole(path)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer whitespace-nowrap shrink-0 ${
                            isApplied
                              ? 'bg-emerald-600 text-white'
                              : 'border border-slate-300 dark:border-slate-700 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
                          }`}
                        >
                          <span>{isApplied ? 'Applied to Profile' : 'Set as Target Role'}</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
                        {path.whyItFits}
                      </p>

                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        <span className="font-semibold text-slate-700 dark:text-slate-300">
                          Core Technologies:
                        </span>{' '}
                        {path.coreTechnologies.join(' · ')}
                      </p>

                      <div className="pt-3 border-t border-slate-200 dark:border-slate-800 grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {path.roadmapSteps.map((step) => (
                          <div
                            key={`${step.phase}-${step.title}`}
                            className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1"
                          >
                            <p className="text-[11px] font-mono text-indigo-600 dark:text-indigo-400">
                              {step.phase} · {step.duration}
                            </p>
                            <p className="text-xs font-semibold text-slate-900 dark:text-slate-100">
                              {step.title}
                            </p>
                            <p className="text-xs text-slate-500 dark:text-slate-400">
                              {step.topics.join(', ')}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl flex flex-col h-[620px]">
          <div className="px-6 py-4 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
                CareerOS Mentor Session
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Tailored to {profile.targetRole} · {profile.educationLevel}
              </p>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6 space-y-4">
            {messages.map((msg, i) => (
              <div
                key={`${msg.timestamp}-${i}`}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-4 py-3 text-sm leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-indigo-600 text-white'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-800 dark:text-slate-100'
                  }`}
                >
                  {msg.content}
                </div>
              </div>
            ))}
            {chatLoading && (
              <div className="flex justify-start">
                <div className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-slate-100 dark:bg-slate-800 text-sm text-slate-600 dark:text-slate-300">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Thinking through your career plan...</span>
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-3 border-t border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex flex-wrap gap-2">
              {STARTER_QUESTIONS.map((q) => (
                <button
                  key={q}
                  type="button"
                  disabled={chatLoading}
                  onClick={() => sendChatMessage(q)}
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer text-left"
                >
                  {q}
                </button>
              ))}
            </div>

            {chatError && (
              <p className="text-xs text-rose-600 dark:text-rose-400">{chatError}</p>
            )}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendChatMessage();
              }}
              className="flex items-center gap-2.5"
            >
              <input
                type="text"
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                placeholder="Ask about roles, DSA vs projects, salary negotiation, or study plans..."
                maxLength={1000}
                className="flex-1 px-4 py-2.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
              <button
                type="submit"
                disabled={chatLoading || !chatInput.trim()}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 disabled:opacity-50 transition-colors cursor-pointer shrink-0"
              >
                <Send className="w-4 h-4" />
                <span>Send</span>
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
