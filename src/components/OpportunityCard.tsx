import { ArrowRight, Bookmark, BookmarkCheck } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';
import type { MatchResult, Opportunity } from '../types';
import { DeadlineBadge, MatchBadge, ProviderBadge, TypeBadge } from './StatusBadge';

interface Props {
  opportunity: Opportunity;
  match: MatchResult;
}

export function OpportunityCard({ opportunity, match }: Props) {
  const { savedPlan, toggleSaveOpportunity, language } = useAppStore();
  const t = useT(language);
  const isSaved = savedPlan.some((item) => item.opportunityId === opportunity.id);

  return (
    <article
      className={`group flex flex-col justify-between rounded-2xl border bg-white p-5 shadow-xs transition-all hover:shadow-md dark:bg-slate-900 ${
        match.isClosed
          ? 'border-slate-200/70 opacity-65 dark:border-slate-800'
          : 'border-slate-200 hover:border-teal-500/40 dark:border-slate-800 dark:hover:border-teal-500/40'
      }`}
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-1.5">
            <ProviderBadge type={opportunity.providerType} />
            <TypeBadge type={opportunity.opportunityType} />
          </div>
          <MatchBadge status={match.status} />
        </div>

        <h3 className="mt-3 font-display text-lg font-bold leading-snug text-indigo-950 dark:text-white">
          <Link
            to={`/opportunity/${opportunity.id}`}
            className="hover:text-teal-700 dark:hover:text-teal-400"
          >
            {opportunity.name}
          </Link>
        </h3>
        <p className="mt-1 text-xs font-medium text-slate-500 dark:text-slate-400">
          {opportunity.providerName}
        </p>

        <div className="mt-3 flex flex-wrap items-center gap-2">
          <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
            {opportunity.benefitSummary}
          </span>
          <DeadlineBadge deadline={opportunity.deadline} />
        </div>

        <p className="mt-3 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          <span className="font-semibold text-slate-800 dark:text-slate-100">Why: </span>
          {match.primaryReason}
        </p>
      </div>

      <div className="mt-5 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
        <button
          type="button"
          onClick={() => toggleSaveOpportunity(opportunity.id)}
          aria-pressed={isSaved}
          className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
            isSaved
              ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-600/30 dark:bg-teal-950/70 dark:text-teal-300'
              : 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
          }`}
        >
          {isSaved ? (
            <BookmarkCheck className="h-3.5 w-3.5" aria-hidden="true" />
          ) : (
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
          )}
          {isSaved ? t('savedBtn') : t('saveBtn')}
        </button>

        <Link
          to={`/opportunity/${opportunity.id}`}
          className="inline-flex items-center gap-1 rounded-lg bg-indigo-950 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-800 dark:bg-teal-600 dark:hover:bg-teal-500"
        >
          <span>{t('viewBtn')}</span>
          <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
