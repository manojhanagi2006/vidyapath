import {
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  Filter,
  Search,
  Sparkles,
  UserPlus,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { OpportunityCard } from '../components/OpportunityCard';
import { useT } from '../i18n/translations';
import { evaluateAllOpportunities } from '../lib/match';
import { calculateProfileCompleteness, daysUntilDeadline } from '../lib/utils';
import { useAppStore } from '../store/useAppStore';
import type { OpportunityType, ProviderType } from '../types';

type SortOption = 'match' | 'deadline' | 'amount';
type DeadlineFilter = 'all' | '14d' | '30d' | 'rolling';
type AmountFilter = 'all' | 'paid' | '25k' | '50k';

export function DashboardPage() {
  const { profile, loadDemoProfile, language, opportunities, apiError, opportunitiesLoading } = useAppStore();
  const t = useT(language);

  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | OpportunityType>('all');
  const [providerFilter, setProviderFilter] = useState<'all' | ProviderType>('all');
  const [deadlineFilter, setDeadlineFilter] = useState<DeadlineFilter>('all');
  const [amountFilter, setAmountFilter] = useState<AmountFilter>('all');
  const [sortBy, setSortBy] = useState<SortOption>('match');
  const [showNotMatched, setShowNotMatched] = useState(false);
  const [showClosed, setShowClosed] = useState(false);

  const completeness = calculateProfileCompleteness(profile);

  const evaluated = useMemo(() => {
    const results = evaluateAllOpportunities(opportunities, profile);
    return opportunities.map((opp, idx) => ({
      opp,
      match: results[idx],
    }));
  }, [profile, opportunities]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return evaluated
      .filter(({ opp }) => {
        if (typeFilter !== 'all' && opp.opportunityType !== typeFilter) return false;
        if (providerFilter !== 'all' && opp.providerType !== providerFilter) return false;

        if (deadlineFilter === 'rolling' && opp.deadline !== 'rolling') return false;
        if (deadlineFilter === '14d') {
          const d = daysUntilDeadline(opp.deadline);
          if (d === null || d < 0 || d > 14) return false;
        }
        if (deadlineFilter === '30d') {
          const d = daysUntilDeadline(opp.deadline);
          if (d === null || d < 0 || d > 30) return false;
        }

        if (amountFilter === 'paid' && opp.benefitAmountAnnual <= 0) return false;
        if (amountFilter === '25k' && opp.benefitAmountAnnual < 25000) return false;
        if (amountFilter === '50k' && opp.benefitAmountAnnual < 50000) return false;

        if (q) {
          const hay = `${opp.name} ${opp.providerName} ${opp.description} ${opp.benefitSummary}`.toLowerCase();
          if (!hay.includes(q)) return false;
        }
        return true;
      })
      .sort((a, b) => {
        if (sortBy === 'amount') {
          return b.opp.benefitAmountAnnual - a.opp.benefitAmountAnnual;
        }
        if (sortBy === 'deadline') {
          const da = a.opp.deadline === 'rolling' ? 9999 : (daysUntilDeadline(a.opp.deadline) ?? 9999);
          const db = b.opp.deadline === 'rolling' ? 9999 : (daysUntilDeadline(b.opp.deadline) ?? 9999);
          return da - db;
        }
        // Sort by match strength (likely before possible, then score)
        if (a.match.status !== b.match.status) {
          const rank: Record<string, number> = {
            likely: 0,
            possible: 1,
            not_matched: 2,
            closed: 3,
          };
          return rank[a.match.status] - rank[b.match.status];
        }
        return b.match.score - a.match.score;
      });
  }, [evaluated, search, typeFilter, providerFilter, deadlineFilter, amountFilter, sortBy]);

  // Summary counts computed from all evaluated matches (before UI filters)
  const activeMatches = evaluated.filter(
    (x) => x.match.status === 'likely' || x.match.status === 'possible'
  );
  const closingWithin14 = activeMatches.filter((x) => {
    const d = daysUntilDeadline(x.opp.deadline);
    return d !== null && d >= 0 && d <= 14;
  });
  // "Missed opportunity" insight: non-NSP / scattered CSR, state & private matches
  const scatteredMatchesCount = activeMatches.filter(
    (x) => x.opp.providerType !== 'central' || x.opp.opportunityType === 'scheme'
  ).length;

  // Filtered groups
  const closingSoonList = filtered.filter((x) => {
    if (x.match.status !== 'likely' && x.match.status !== 'possible') return false;
    const d = daysUntilDeadline(x.opp.deadline);
    return d !== null && d >= 0 && d <= 14;
  });
  const likelyList = filtered.filter((x) => x.match.status === 'likely');
  const possibleList = filtered.filter((x) => x.match.status === 'possible');
  const notMatchedList = filtered.filter((x) => x.match.status === 'not_matched');
  const closedList = filtered.filter((x) => x.match.status === 'closed');

  const clearFilters = () => {
    setSearch('');
    setTypeFilter('all');
    setProviderFilter('all');
    setDeadlineFilter('all');
    setAmountFilter('all');
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6">
      {apiError && <div role="status" className="mb-4 rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900 dark:border-amber-800 dark:bg-amber-950/40 dark:text-amber-200">Backend unavailable; showing the bundled demo listings. Start the API to load reviewed listings. ({apiError})</div>}
      {opportunitiesLoading && <p className="mb-3 text-xs text-slate-500">Refreshing listings from backend…</p>}
      {/* Empty/Incomplete Profile Nudge */}
      {completeness.percent < 40 && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-amber-300/80 bg-amber-50 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-amber-800/70 dark:bg-amber-950/40">
          <div className="flex items-start gap-3">
            <UserPlus className="mt-0.5 h-5 w-5 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
            <div>
              <p className="text-sm font-semibold text-amber-950 dark:text-amber-200">
                Your profile is {completeness.percent}% complete — most schemes show as “Possible match”.
              </p>
              <p className="text-xs text-amber-800 dark:text-amber-300/90">
                Add your education level, marks, state, and income to narrow down exact matches, or try the demo profile.
              </p>
            </div>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <Link
              to="/profile"
              className="rounded-xl bg-indigo-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800 dark:bg-teal-600"
            >
              Complete profile
            </Link>
            <button
              type="button"
              onClick={loadDemoProfile}
              className="inline-flex items-center gap-1 rounded-xl border border-amber-400 bg-white px-3 py-2 text-xs font-semibold text-amber-950 hover:bg-amber-100 dark:border-amber-700 dark:bg-slate-900 dark:text-amber-200"
            >
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              {t('ctaDemo')}
            </button>
          </div>
        </div>
      )}

      {/* Header Summary */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-indigo-950 sm:text-3xl dark:text-white">
            {t('dashTitle')}
          </h1>
          <p className="mt-1.5 text-base font-medium text-slate-700 dark:text-slate-300">
            <span className="font-bold text-teal-700 dark:text-teal-400">
              {activeMatches.length} opportunities
            </span>{' '}
            may match you,{' '}
            <span className="font-bold text-rose-700 dark:text-rose-400">
              {closingWithin14.length} close within 14 days
            </span>
            .
          </p>
        </div>

        {/* Missed opportunity insight */}
        {scatteredMatchesCount > 0 && (
          <div className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/80 px-3.5 py-2 text-xs font-medium text-indigo-950 dark:border-indigo-800/70 dark:bg-indigo-950/50 dark:text-indigo-200">
            <Sparkles className="h-4 w-4 shrink-0 text-amber-500" aria-hidden="true" />
            <span>
              You’d have missed <strong>{scatteredMatchesCount}</strong> state, CSR &amp; private schemes without VidyāPath.
            </span>
          </div>
        )}
      </div>

      {/* Disclaimer Banner */}
      <div className="mt-4 flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
        <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
        <span>{t('disclaimerBanner')}</span>
      </div>

      {/* Filters & Search */}
      <section
        aria-label="Filter and sort opportunities"
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-6">
          <div className="relative sm:col-span-2">
            <Search
              className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400"
              aria-hidden="true"
            />
            <input
              type="search"
              aria-label="Search opportunities"
              placeholder={t('dashSearchPlaceholder')}
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>

          <select
            aria-label={t('filterType')}
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'all' | OpportunityType)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">All types</option>
            <option value="scholarship">Scholarships</option>
            <option value="exam">Entrance Exams</option>
            <option value="scheme">Welfare Schemes</option>
            <option value="internship">Internships</option>
            <option value="job">Jobs</option>
          </select>

          <select
            aria-label={t('filterProvider')}
            value={providerFilter}
            onChange={(e) => setProviderFilter(e.target.value as 'all' | ProviderType)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">All providers</option>
            <option value="central">Central Govt</option>
            <option value="state">State Govt</option>
            <option value="csr">CSR</option>
            <option value="private">Private</option>
          </select>

          <select
            aria-label={t('filterDeadline')}
            value={deadlineFilter}
            onChange={(e) => setDeadlineFilter(e.target.value as DeadlineFilter)}
            className="rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="all">Any deadline</option>
            <option value="14d">Closing in 14 days</option>
            <option value="30d">Closing in 30 days</option>
            <option value="rolling">Rolling</option>
          </select>

          <div className="flex gap-2">
            <select
              aria-label="Minimum benefit amount"
              value={amountFilter}
              onChange={(e) => setAmountFilter(e.target.value as AmountFilter)}
              className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="all">Any amount</option>
              <option value="paid">Financial aid (&gt; ₹0)</option>
              <option value="25k">₹25,000+ / yr</option>
              <option value="50k">₹50,000+ / yr</option>
            </select>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 text-xs dark:border-slate-800">
          <div className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
            <Filter className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Showing {filtered.length} of {opportunities.length}</span>
            {(search || typeFilter !== 'all' || providerFilter !== 'all' || deadlineFilter !== 'all' || amountFilter !== 'all') && (
              <button
                type="button"
                onClick={clearFilters}
                className="font-semibold text-teal-700 hover:underline dark:text-teal-400"
              >
                Reset filters
              </button>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label htmlFor="sort-select" className="font-medium text-slate-600 dark:text-slate-400">
              {t('sortBy')}:
            </label>
            <select
              id="sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            >
              <option value="match">Match strength</option>
              <option value="deadline">Soonest deadline</option>
              <option value="amount">Highest benefit</option>
            </select>
          </div>
        </div>
      </section>

      {/* Empty state if filters match nothing */}
      {filtered.length === 0 && (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <p className="font-display text-lg font-bold text-indigo-950 dark:text-white">
            No opportunities match your current filters
          </p>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Try clearing your search or widening the deadline and provider filters.
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 rounded-xl bg-indigo-950 px-4 py-2 text-xs font-semibold text-white dark:bg-teal-600"
          >
            Reset all filters
          </button>
        </div>
      )}

      {/* Closing soon */}
      {closingSoonList.length > 0 && (
        <section className="mt-8" aria-labelledby="heading-closing">
          <div className="flex items-center justify-between">
            <h2
              id="heading-closing"
              className="font-display text-xl font-bold text-rose-800 dark:text-rose-300"
            >
              {t('closingSoon')} ({closingSoonList.length})
            </h2>
          </div>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {closingSoonList.map(({ opp, match }) => (
              <OpportunityCard key={`soon-${opp.id}`} opportunity={opp} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Likely matches */}
      {likelyList.length > 0 && (
        <section className="mt-10" aria-labelledby="heading-likely">
          <h2
            id="heading-likely"
            className="font-display text-xl font-bold text-indigo-950 dark:text-white"
          >
            {t('likelyMatch')} ({likelyList.length})
          </h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {likelyList.map(({ opp, match }) => (
              <OpportunityCard key={opp.id} opportunity={opp} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Possible matches */}
      {possibleList.length > 0 && (
        <section className="mt-10" aria-labelledby="heading-possible">
          <h2
            id="heading-possible"
            className="font-display text-xl font-bold text-indigo-950 dark:text-white"
          >
            {t('possibleMatch')} ({possibleList.length})
          </h2>
          <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
            No disqualifying mismatches found, but some profile fields are missing or overlap. Open any card to see what to add.
          </p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {possibleList.map(({ opp, match }) => (
              <OpportunityCard key={opp.id} opportunity={opp} match={match} />
            ))}
          </div>
        </section>
      )}

      {/* Not matched (collapsible) */}
      {notMatchedList.length > 0 && (
        <section className="mt-10 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setShowNotMatched((s) => !s)}
            aria-expanded={showNotMatched}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-800 dark:text-slate-100">
                {t('notMatched')} ({notMatchedList.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Hidden by default because at least one criterion didn’t match your profile. Expand to see why.
              </p>
            </div>
            {showNotMatched ? (
              <ChevronUp className="h-5 w-5 text-slate-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-slate-500" />
            )}
          </button>
          {showNotMatched && (
            <div className="grid gap-4 border-t border-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800">
              {notMatchedList.map(({ opp, match }) => (
                <OpportunityCard key={opp.id} opportunity={opp} match={match} />
              ))}
            </div>
          )}
        </section>
      )}

      {/* Closed (collapsible) */}
      {closedList.length > 0 && (
        <section className="mt-4 rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
          <button
            type="button"
            onClick={() => setShowClosed((s) => !s)}
            aria-expanded={showClosed}
            className="flex w-full items-center justify-between px-5 py-4 text-left"
          >
            <div>
              <h2 className="font-display text-lg font-bold text-slate-600 dark:text-slate-300">
                {t('closedSection')} ({closedList.length})
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Past application deadline — kept dimmed for next-cycle planning.
              </p>
            </div>
            {showClosed ? (
              <ChevronUp className="h-5 w-5 text-slate-500" />
            ) : (
              <ChevronDown className="h-5 w-5 text-slate-500" />
            )}
          </button>
          {showClosed && (
            <div className="grid gap-4 border-t border-slate-100 p-5 sm:grid-cols-2 lg:grid-cols-3 dark:border-slate-800">
              {closedList.map(({ opp, match }) => (
                <OpportunityCard key={opp.id} opportunity={opp} match={match} />
              ))}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
