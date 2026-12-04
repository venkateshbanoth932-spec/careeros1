import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CheckCircle2,
  ExternalLink,
  Info,
  Search,
  ShieldCheck,
} from 'lucide-react';
import { OPPORTUNITY_LISTINGS } from '../data/opportunitiesData';
import type { OpportunityListing, SavedItem } from '../types/career';

interface OpportunitiesViewProps {
  savedItems: SavedItem[];
  onSaveOpportunity: (
    opp: OpportunityListing,
    status: 'saved' | 'applied'
  ) => Promise<void>;
  onRemoveSaved: (itemId: string) => Promise<void>;
  onViewOpportunity: (opp: OpportunityListing) => Promise<void>;
}

export const OpportunitiesView: React.FC<OpportunitiesViewProps> = ({
  savedItems,
  onSaveOpportunity,
  onRemoveSaved,
  onViewOpportunity,
}) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'All' | 'Internship' | 'Full-Time' | 'Apprenticeship'>('All');
  const [verificationFilter, setVerificationFilter] = useState<'all' | 'verified' | 'sample'>('all');
  const [workModeFilter, setWorkModeFilter] = useState<'All' | 'Remote' | 'Hybrid' | 'On-site'>('All');
  const [sampleModalOpp, setSampleModalOpp] = useState<OpportunityListing | null>(null);

  const savedByRef = useMemo(() => {
    const map: Record<string, SavedItem> = {};
    for (const item of savedItems) {
      if (item.itemType === 'job') {
        map[item.refId] = item;
      }
    }
    return map;
  }, [savedItems]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return OPPORTUNITY_LISTINGS.filter((opp) => {
      const typeOk = typeFilter === 'All' || opp.type === typeFilter;
      const verOk = verificationFilter === 'all' || opp.verification === verificationFilter;
      const modeOk = workModeFilter === 'All' || opp.workMode === workModeFilter;
      const searchOk =
        !q ||
        opp.company.toLowerCase().includes(q) ||
        opp.role.toLowerCase().includes(q) ||
        opp.domain.toLowerCase().includes(q) ||
        opp.skills.some((s) => s.toLowerCase().includes(q));
      return typeOk && verOk && modeOk && searchOk;
    });
  }, [search, typeFilter, verificationFilter, workModeFilter]);

  return (
    <div className="space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900 dark:text-slate-50">
          Internships &amp; Job Portal
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          Explore official university recruiting portals alongside labeled sample practice listings.
        </p>
      </div>

      {/* Transparency Notice */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <Info className="w-5 h-5 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
          <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
            <span className="font-semibold text-slate-900 dark:text-slate-100">
              Source Transparency:
            </span>{' '}
            Listings marked <strong className="text-emerald-700 dark:text-emerald-400">Verified Official Portal</strong> link directly to official company university &amp; early-career hiring sites. Items labeled <strong className="text-amber-700 dark:text-amber-400">Sample Practice Listing</strong> are curated examples for eligibility &amp; application workflow practice.
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-4 space-y-3">
        <div className="flex flex-col lg:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search company, role, domain, or skill (e.g., React, Python, Security)..."
              className="w-full pl-9 pr-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100"
            />
          </div>

          <select
            value={workModeFilter}
            onChange={(e) => setWorkModeFilter(e.target.value as typeof workModeFilter)}
            className="px-3 py-2 text-sm rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 text-slate-800 dark:text-slate-200"
          >
            <option value="All">All Work Modes</option>
            <option value="Remote">Remote</option>
            <option value="Hybrid">Hybrid</option>
            <option value="On-site">On-site</option>
          </select>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(['all', 'verified', 'sample'] as const).map((v) => (
              <button
                key={v}
                type="button"
                onClick={() => setVerificationFilter(v)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  verificationFilter === v
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {v === 'all' ? 'All Sources' : v === 'verified' ? 'Verified Official Portals' : 'Sample Practice Listings'}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 rounded-lg bg-slate-100 dark:bg-slate-800">
            {(['All', 'Internship', 'Full-Time', 'Apprenticeship'] as const).map((t) => (
              <button
                key={t}
                type="button"
                onClick={() => setTypeFilter(t)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors cursor-pointer whitespace-nowrap ${
                  typeFilter === t
                    ? 'bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 shadow-sm'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Listings */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl divide-y divide-slate-200 dark:divide-slate-800">
        {filtered.length === 0 ? (
          <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
            No opportunities match your search or filter criteria.
          </div>
        ) : (
          filtered.map((opp) => {
            const saved = savedByRef[opp.id];
            const isVerified = opp.verification === 'verified';

            return (
              <div
                key={opp.id}
                className="p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
              >
                <div className="space-y-2 max-w-3xl">
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span
                      className={`inline-flex items-center gap-1 font-semibold ${
                        isVerified
                          ? 'text-emerald-700 dark:text-emerald-400'
                          : 'text-amber-700 dark:text-amber-400'
                      }`}
                    >
                      {isVerified ? (
                        <ShieldCheck className="w-3.5 h-3.5" />
                      ) : (
                        <Info className="w-3.5 h-3.5" />
                      )}
                      {isVerified ? 'Verified Official Portal' : 'Sample Practice Listing'}
                    </span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-slate-600 dark:text-slate-400">{opp.type}</span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-slate-600 dark:text-slate-400">{opp.workMode}</span>
                    <span className="text-slate-400" aria-hidden="true">·</span>
                    <span className="text-slate-600 dark:text-slate-400">{opp.location}</span>
                  </div>

                  <h2 className="text-base font-bold text-slate-900 dark:text-slate-100">
                    {opp.role} <span className="font-normal text-slate-500">at {opp.company}</span>
                  </h2>

                  <p className="text-xs text-slate-600 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">
                      Eligibility:
                    </span>{' '}
                    {opp.eligibility}
                  </p>

                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    <span className="font-medium text-slate-700 dark:text-slate-300">Skills:</span>{' '}
                    {opp.skills.join(' · ')} <span aria-hidden="true">·</span> {opp.stipendOrSalary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                  <button
                    type="button"
                    onClick={() =>
                      saved
                        ? onRemoveSaved(saved.id)
                        : onSaveOpportunity(opp, 'saved')
                    }
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      saved
                        ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400 bg-indigo-50/50 dark:bg-indigo-950/30'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <Bookmark className="w-3.5 h-3.5" />
                    <span>{saved ? 'Saved' : 'Save'}</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onSaveOpportunity(opp, 'applied')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium rounded-lg border transition-colors cursor-pointer whitespace-nowrap ${
                      saved?.status === 'applied'
                        ? 'border-emerald-600 text-emerald-700 dark:text-emerald-400 bg-emerald-50/60 dark:bg-emerald-950/30'
                        : 'border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{saved?.status === 'applied' ? 'Applied' : 'Mark Applied'}</span>
                  </button>

                  {isVerified ? (
                    <a
                      href={opp.applyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => onViewOpportunity(opp)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 transition-colors whitespace-nowrap"
                    >
                      <span>Open Official Portal</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        onViewOpportunity(opp);
                        setSampleModalOpp(opp);
                      }}
                      className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold rounded-lg bg-slate-800 dark:bg-slate-700 text-white hover:bg-slate-900 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <span>Practice Application</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Practice Modal for Sample Listings */}
      {sampleModalOpp && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-6 space-y-4">
            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100">
              Sample Practice Listing
            </h3>
            <p className="text-sm text-slate-600 dark:text-slate-400 leading-relaxed">
              <strong>{sampleModalOpp.role}</strong> at {sampleModalOpp.company} is a sample
              practice listing created so you can test eligibility matching and application tracking
              before applying on verified company portals.
            </p>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setSampleModalOpp(null)}
                className="px-4 py-2 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-300 cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={async () => {
                  await onSaveOpportunity(sampleModalOpp, 'applied');
                  setSampleModalOpp(null);
                }}
                className="px-4 py-2 text-xs font-semibold rounded-lg bg-indigo-600 text-white hover:bg-indigo-700 cursor-pointer"
              >
                Record Practice Application
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
