import React, { useState } from 'react';
import { jsPDF } from 'jspdf';
import {
  Check,
  Download,
  Loader2,
  Plus,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import type { ResumeDocument, ResumeTemplateId } from '../types/career';

interface ResumeBuilderViewProps {
  resume: ResumeDocument;
  targetRole: string;
  onSaveResume: (doc: ResumeDocument) => Promise<void>;
}

const TEMPLATES: { id: ResumeTemplateId; name: string; description: string }[] = [
  { id: 'executive', name: 'Executive Classic', description: 'Clean single-column ATS-optimized hierarchy' },
  { id: 'modern', name: 'Modern Accent', description: 'Indigo header accent with structured section rules' },
  { id: 'minimal', name: 'Minimal Technical', description: 'Compact engineering layout for 1-page density' },
];

export const ResumeBuilderView: React.FC<ResumeBuilderViewProps> = ({
  resume,
  targetRole,
  onSaveResume,
}) => {
  const [draft, setDraft] = useState<ResumeDocument>(resume);
  const [skillInput, setSkillInput] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiBullets, setAiBullets] = useState<string[]>([]);

  const handleSave = async () => {
    if (!draft.fullName.trim() || !draft.email.trim()) {
      setErrorMsg('Full name and email address are required before saving.');
      return;
    }
    setErrorMsg(null);
    setSaving(true);
    try {
      await onSaveResume(draft);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 2500);
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'Unable to save resume.');
    } finally {
      setSaving(false);
    }
  };

  const handleEnhanceWithAI = async () => {
    setAiLoading(true);
    setErrorMsg(null);
    try {
      const expSummary = draft.experience
        .map((e) => `${e.role} at ${e.company}: ${e.highlights}`)
        .join(' | ');
      const res = await fetch('/api/resume/enhance', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          targetRole: targetRole || draft.headline,
          summary: draft.summary,
          skills: draft.skills,
          experienceSummary: expSummary,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to polish resume summary.');
      }
      if (typeof data.enhancedSummary === 'string' && data.enhancedSummary.trim()) {
        setDraft((prev) => ({ ...prev, summary: data.enhancedSummary.trim() }));
      }
      if (Array.isArray(data.suggestedBullets)) {
        setAiBullets(data.suggestedBullets);
      }
    } catch (err) {
      setErrorMsg(err instanceof Error ? err.message : 'AI polish failed.');
    } finally {
      setAiLoading(false);
    }
  };

  const handleExportPDF = () => {
    if (!draft.fullName.trim()) {
      setErrorMsg('Please enter your full name before exporting PDF.');
      return;
    }
    setErrorMsg(null);

    const doc = new jsPDF({ unit: 'pt', format: 'letter' });
    const pageWidth = doc.internal.pageSize.getWidth();
    const pageHeight = doc.internal.pageSize.getHeight();
    const margin = 46;
    const maxWidth = pageWidth - margin * 2;
    let y = 50;

    const ensureSpace = (needed: number) => {
      if (y + needed > pageHeight - 46) {
        doc.addPage();
        y = 50;
      }
    };

    const drawSectionHeader = (title: string) => {
      ensureSpace(34);
      y += 10;
      doc.setFont('helvetica', 'bold');
      doc.setFontSize(10.5);
      if (draft.templateId === 'modern') {
        doc.setTextColor(67, 56, 202);
      } else {
        doc.setTextColor(15, 23, 42);
      }
      doc.text(title.toUpperCase(), margin, y);
      y += 4;
      doc.setDrawColor(203, 213, 225);
      doc.setLineWidth(0.75);
      doc.line(margin, y, pageWidth - margin, y);
      y += 14;
    };

    // Header
    doc.setFont('helvetica', 'bold');
    doc.setFontSize(draft.templateId === 'minimal' ? 18 : 21);
    doc.setTextColor(draft.templateId === 'modern' ? 67 : 15, draft.templateId === 'modern' ? 56 : 23, draft.templateId === 'modern' ? 202 : 42);
    doc.text(draft.fullName, margin, y);
    y += 16;

    if (draft.headline) {
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(11);
      doc.setTextColor(71, 85, 105);
      doc.text(draft.headline, margin, y);
      y += 15;
    }

    const contactLine = [draft.email, draft.phone, draft.location, draft.website]
      .filter(Boolean)
      .join('  |  ');
    doc.setFontSize(9);
    doc.setTextColor(100, 116, 139);
    const contactLines = doc.splitTextToSize(contactLine, maxWidth);
    doc.text(contactLines, margin, y);
    y += contactLines.length * 12 + 4;

    // Summary
    if (draft.summary.trim()) {
      drawSectionHeader('Professional Summary');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      const lines = doc.splitTextToSize(draft.summary.trim(), maxWidth);
      doc.text(lines, margin, y);
      y += lines.length * 13 + 4;
    }

    // Skills
    if (draft.skills.length > 0) {
      drawSectionHeader('Technical Skills');
      doc.setFont('helvetica', 'normal');
      doc.setFontSize(10);
      doc.setTextColor(30, 41, 59);
      const skillLines = doc.splitTextToSize(draft.skills.join(' · '), maxWidth);
      doc.text(skillLines, margin, y);
      y += skillLines.length * 13 + 4;
    }

    // Experience
    if (draft.experience.length > 0) {
      drawSectionHeader('Experience');
      for (const exp of draft.experience) {
        ensureSpace(50);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`${exp.role} — ${exp.company}`, margin, y);
        if (exp.period) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(100, 116, 139);
          doc.text(exp.period, pageWidth - margin, y, { align: 'right' });
        }
        y += 14;
        if (exp.highlights) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.8);
          doc.setTextColor(51, 65, 85);
          const hLines = doc.splitTextToSize(exp.highlights, maxWidth);
          doc.text(hLines, margin, y);
          y += hLines.length * 13 + 6;
        }
      }
    }

    // Projects
    if (draft.projects.length > 0) {
      drawSectionHeader('Projects');
      for (const proj of draft.projects) {
        ensureSpace(46);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(proj.name, margin, y);
        if (proj.techStack) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9);
          doc.setTextColor(100, 116, 139);
          doc.text(proj.techStack, pageWidth - margin, y, { align: 'right' });
        }
        y += 14;
        if (proj.highlights) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.8);
          doc.setTextColor(51, 65, 85);
          const pLines = doc.splitTextToSize(proj.highlights, maxWidth);
          doc.text(pLines, margin, y);
          y += pLines.length * 13 + 6;
        }
      }
    }

    // Education
    if (draft.education.length > 0) {
      drawSectionHeader('Education');
      for (const edu of draft.education) {
        ensureSpace(36);
        doc.setFont('helvetica', 'bold');
        doc.setFontSize(10.5);
        doc.setTextColor(15, 23, 42);
        doc.text(edu.institution, margin, y);
        if (edu.period) {
          doc.setFont('helvetica', 'normal');
          doc.setFontSize(9.5);
          doc.setTextColor(100, 116, 139);
          doc.text(edu.period, pageWidth - margin, y, { align: 'right' });
        }
        y += 14;
        doc.setFont('helvetica', 'normal');
        doc.setFontSize(9.8);
        doc.setTextColor(51, 65, 85);
        doc.text(`${edu.degree}${edu.gpa ? ` · GPA: ${edu.gpa}` : ''}`, margin, y);
        y += 16;
      }
    }

    const safeFilename = `${draft.fullName.toLowerCase().replace(/[^a-z0-9]+/g, '_')}_resume.pdf`;
    doc.save(safeFilename);
  };

  const addSkill = () => {
    const trimmed = skillInput.trim();
    if (!trimmed) return;
    if (!draft.skills.some((s) => s.toLowerCase() === trimmed.toLowerCase())) {
      setDraft((p) => ({ ...p, skills: [...p.skills, trimmed.slice(0, 50)].slice(0, 40) }));
    }
    setSkillInput('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
            Resume Builder
          </h1>
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Customize templates, polish bullet points with AI, save to cloud, and export PDF.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            disabled={saving}
            onClick={handleSave}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
          >
            {savedNotice ? (
              <>
                <Check className="w-4 h-4 text-emerald-600" />
                <span>Saved</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Resume'}</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportPDF}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export PDF</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-3.5 rounded-lg border border-rose-200 dark:border-rose-900 bg-rose-50 dark:bg-rose-950/40 text-xs text-rose-700 dark:text-rose-300">
          {errorMsg}
        </div>
      )}

      {/* Template Switcher */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {TEMPLATES.map((tpl) => (
          <button
            key={tpl.id}
            type="button"
            onClick={() => setDraft((p) => ({ ...p, templateId: tpl.id }))}
            className={`text-left p-4 rounded-xl border transition-colors cursor-pointer ${
              draft.templateId === tpl.id
                ? 'border-indigo-600 bg-indigo-50/50 dark:bg-indigo-950/30'
                : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:border-slate-300 dark:hover:border-slate-700'
            }`}
          >
            <p className="text-sm font-semibold text-slate-900 dark:text-slate-100">{tpl.name}</p>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{tpl.description}</p>
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 items-start">
        {/* Left Editor */}
        <div className="xl:col-span-6 space-y-5">
          {/* Contact & Summary */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
              Personal Details &amp; Summary
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Full Name *
                </label>
                <input
                  type="text"
                  value={draft.fullName}
                  onChange={(e) => setDraft((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Target Headline
                </label>
                <input
                  type="text"
                  value={draft.headline}
                  onChange={(e) => setDraft((p) => ({ ...p, headline: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Email *
                </label>
                <input
                  type="email"
                  value={draft.email}
                  onChange={(e) => setDraft((p) => ({ ...p, email: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Phone
                </label>
                <input
                  type="text"
                  value={draft.phone}
                  onChange={(e) => setDraft((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Location
                </label>
                <input
                  type="text"
                  value={draft.location}
                  onChange={(e) => setDraft((p) => ({ ...p, location: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
                  Portfolio / GitHub URL
                </label>
                <input
                  type="text"
                  value={draft.website}
                  onChange={(e) => setDraft((p) => ({ ...p, website: e.target.value }))}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-slate-600 dark:text-slate-400">
                  Professional Summary
                </label>
                <button
                  type="button"
                  disabled={aiLoading}
                  onClick={handleEnhanceWithAI}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer disabled:opacity-50"
                >
                  {aiLoading ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="w-3.5 h-3.5" />
                  )}
                  <span>{aiLoading ? 'Polishing...' : 'Polish with AI'}</span>
                </button>
              </div>
              <textarea
                rows={4}
                value={draft.summary}
                onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))}
                className="w-full px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              {aiBullets.length > 0 && (
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-1">
                  <p className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                    AI Suggested Impact Bullets (copy into Experience/Projects):
                  </p>
                  <ul className="list-disc pl-4 text-xs text-slate-600 dark:text-slate-400 space-y-1">
                    {aiBullets.map((b) => (
                      <li key={b}>{b}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>

          {/* Skills */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-3">
            <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">Skills</h2>
            <div className="flex gap-2">
              <input
                type="text"
                value={skillInput}
                onChange={(e) => setSkillInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addSkill();
                  }
                }}
                placeholder="Add skill (e.g., Docker)"
                className="flex-1 px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
              />
              <button
                type="button"
                onClick={addSkill}
                className="px-3.5 py-2 text-sm font-medium rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                Add
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {draft.skills.map((s) => (
                <button
                  key={s}
                  type="button"
                  onClick={() =>
                    setDraft((p) => ({ ...p, skills: p.skills.filter((item) => item !== s) }))
                  }
                  className="inline-flex items-center gap-1.5 px-2.5 py-1 text-xs rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:border-rose-400 cursor-pointer"
                >
                  <span>{s}</span>
                  <span aria-hidden="true">×</span>
                </button>
              ))}
            </div>
          </div>

          {/* Experience */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Experience
              </h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    experience: [
                      ...p.experience,
                      {
                        id: `exp_${Date.now()}`,
                        company: 'Company Name',
                        role: 'Software Engineering Intern',
                        period: 'May 2026 – Aug 2026',
                        highlights: 'Built and shipped user-facing features with automated tests.',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Role</span>
              </button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 space-y-4">
              {draft.experience.map((exp, idx) => (
                <div key={exp.id} className="pt-4 first:pt-0 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-medium text-slate-500">Entry #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          experience: p.experience.filter((item) => item.id !== exp.id),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    <input
                      type="text"
                      value={exp.role}
                      placeholder="Role"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          experience: p.experience.map((it) =>
                            it.id === exp.id ? { ...it, role: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <input
                      type="text"
                      value={exp.company}
                      placeholder="Company"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          experience: p.experience.map((it) =>
                            it.id === exp.id ? { ...it, company: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <input
                      type="text"
                      value={exp.period}
                      placeholder="Period"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          experience: p.experience.map((it) =>
                            it.id === exp.id ? { ...it, period: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={exp.highlights}
                    placeholder="Key impact & metrics"
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        experience: p.experience.map((it) =>
                          it.id === exp.id ? { ...it, highlights: e.target.value } : it
                        ),
                      }))
                    }
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Projects */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Projects
              </h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    projects: [
                      ...p.projects,
                      {
                        id: `proj_${Date.now()}`,
                        name: 'New Technical Project',
                        techStack: 'React, TypeScript, Node.js',
                        link: 'https://github.com/username/project',
                        highlights: 'Engineered end-to-end architecture with automated validation.',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Project</span>
              </button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 space-y-4">
              {draft.projects.map((proj, idx) => (
                <div key={proj.id} className="pt-4 first:pt-0 space-y-2.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-medium text-slate-500">Project #{idx + 1}</span>
                    <button
                      type="button"
                      onClick={() =>
                        setDraft((p) => ({
                          ...p,
                          projects: p.projects.filter((item) => item.id !== proj.id),
                        }))
                      }
                      className="text-slate-400 hover:text-rose-600 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={proj.name}
                      placeholder="Project Name"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          projects: p.projects.map((it) =>
                            it.id === proj.id ? { ...it, name: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <input
                      type="text"
                      value={proj.techStack}
                      placeholder="Tech Stack"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          projects: p.projects.map((it) =>
                            it.id === proj.id ? { ...it, techStack: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                  </div>
                  <textarea
                    rows={2}
                    value={proj.highlights}
                    placeholder="What you built and measured outcomes"
                    onChange={(e) =>
                      setDraft((p) => ({
                        ...p,
                        projects: p.projects.map((it) =>
                          it.id === proj.id ? { ...it, highlights: e.target.value } : it
                        ),
                      }))
                    }
                    className="w-full px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Education */}
          <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                Education
              </h2>
              <button
                type="button"
                onClick={() =>
                  setDraft((p) => ({
                    ...p,
                    education: [
                      ...p.education,
                      {
                        id: `edu_${Date.now()}`,
                        institution: 'University Name',
                        degree: 'B.S. Computer Science',
                        period: '2023 – 2027',
                        gpa: '3.8 / 4.0',
                      },
                    ],
                  }))
                }
                className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 hover:underline cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Education</span>
              </button>
            </div>

            <div className="divide-y divide-slate-200 dark:divide-slate-800 space-y-4">
              {draft.education.map((edu) => (
                <div key={edu.id} className="pt-4 first:pt-0 space-y-2.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    <input
                      type="text"
                      value={edu.institution}
                      placeholder="Institution"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          education: p.education.map((it) =>
                            it.id === edu.id ? { ...it, institution: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <input
                      type="text"
                      value={edu.degree}
                      placeholder="Degree"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          education: p.education.map((it) =>
                            it.id === edu.id ? { ...it, degree: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <input
                      type="text"
                      value={edu.period}
                      placeholder="Graduation / Period"
                      onChange={(e) =>
                        setDraft((p) => ({
                          ...p,
                          education: p.education.map((it) =>
                            it.id === edu.id ? { ...it, period: e.target.value } : it
                          ),
                        }))
                      }
                      className="px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                    />
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={edu.gpa}
                        placeholder="GPA"
                        onChange={(e) =>
                          setDraft((p) => ({
                            ...p,
                            education: p.education.map((it) =>
                              it.id === edu.id ? { ...it, gpa: e.target.value } : it
                            ),
                          }))
                        }
                        className="flex-1 px-3 py-1.5 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setDraft((p) => ({
                            ...p,
                            education: p.education.filter((item) => item.id !== edu.id),
                          }))
                        }
                        className="p-2 text-slate-400 hover:text-rose-600 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Right Live Paper Preview */}
        <div className="xl:col-span-6 sticky top-20">
          <div className="bg-white text-slate-900 border border-slate-200 dark:border-slate-700 rounded-xl p-8 lg:p-10 shadow-sm space-y-5">
            <div
              className={`pb-4 border-b ${
                draft.templateId === 'modern' ? 'border-indigo-600' : 'border-slate-300'
              }`}
            >
              <h2
                className={`font-bold tracking-tight ${
                  draft.templateId === 'minimal'
                    ? 'text-xl'
                    : 'text-2xl'
                } ${draft.templateId === 'modern' ? 'text-indigo-700' : 'text-slate-900'}`}
              >
                {draft.fullName || 'Your Full Name'}
              </h2>
              {draft.headline && (
                <p className="text-sm font-medium text-slate-600 mt-0.5">{draft.headline}</p>
              )}
              <p className="text-xs text-slate-500 mt-2">
                {[draft.email, draft.phone, draft.location, draft.website]
                  .filter(Boolean)
                  .join(' · ')}
              </p>
            </div>

            {draft.summary && (
              <div className="space-y-1.5">
                <h3
                  className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1 ${
                    draft.templateId === 'modern' ? 'text-indigo-700' : 'text-slate-800'
                  }`}
                >
                  Summary
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">{draft.summary}</p>
              </div>
            )}

            {draft.skills.length > 0 && (
              <div className="space-y-1.5">
                <h3
                  className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1 ${
                    draft.templateId === 'modern' ? 'text-indigo-700' : 'text-slate-800'
                  }`}
                >
                  Technical Skills
                </h3>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {draft.skills.join(' · ')}
                </p>
              </div>
            )}

            {draft.experience.length > 0 && (
              <div className="space-y-2.5">
                <h3
                  className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1 ${
                    draft.templateId === 'modern' ? 'text-indigo-700' : 'text-slate-800'
                  }`}
                >
                  Experience
                </h3>
                {draft.experience.map((exp) => (
                  <div key={exp.id} className="space-y-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">
                        {exp.role} — {exp.company}
                      </p>
                      <span className="text-[11px] font-mono text-slate-500 shrink-0">
                        {exp.period}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{exp.highlights}</p>
                  </div>
                ))}
              </div>
            )}

            {draft.projects.length > 0 && (
              <div className="space-y-2.5">
                <h3
                  className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1 ${
                    draft.templateId === 'modern' ? 'text-indigo-700' : 'text-slate-800'
                  }`}
                >
                  Projects
                </h3>
                {draft.projects.map((proj) => (
                  <div key={proj.id} className="space-y-0.5">
                    <div className="flex items-baseline justify-between gap-2">
                      <p className="text-xs font-semibold text-slate-900">{proj.name}</p>
                      <span className="text-[11px] text-slate-500 shrink-0">
                        {proj.techStack}
                      </span>
                    </div>
                    <p className="text-xs text-slate-700 leading-relaxed">{proj.highlights}</p>
                  </div>
                ))}
              </div>
            )}

            {draft.education.length > 0 && (
              <div className="space-y-2">
                <h3
                  className={`text-xs font-bold uppercase tracking-wider border-b border-slate-200 pb-1 ${
                    draft.templateId === 'modern' ? 'text-indigo-700' : 'text-slate-800'
                  }`}
                >
                  Education
                </h3>
                {draft.education.map((edu) => (
                  <div key={edu.id} className="flex items-baseline justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold text-slate-900">{edu.institution}</p>
                      <p className="text-xs text-slate-700">
                        {edu.degree}
                        {edu.gpa ? ` · GPA: ${edu.gpa}` : ''}
                      </p>
                    </div>
                    <span className="text-[11px] font-mono text-slate-500 shrink-0">
                      {edu.period}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
