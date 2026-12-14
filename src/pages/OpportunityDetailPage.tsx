import {
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  BookmarkCheck,
  CalendarPlus,
  Check,
  CheckCircle2,
  ExternalLink,
  HelpCircle,
  Share2,
  ShieldAlert,
  XCircle,
} from 'lucide-react';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { DeadlineBadge, MatchBadge, ProviderBadge, TypeBadge } from '../components/StatusBadge';
import { evaluateOpportunity } from '../lib/match';
import { downloadIcsReminder, formatDeadlineDisplay } from '../lib/utils';
import { useAppStore } from '../store/useAppStore';

export function OpportunityDetailPage() {
  const { id } = useParams<{ id: string }>();
  const {
    profile,
    savedPlan,
    toggleSaveOpportunity,
    toggleDocumentChecked,
    opportunities,
  } = useAppStore();
  const [copied, setCopied] = useState(false);

  const opportunity = opportunities.find((o) => o.id === id);

  if (!opportunity) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center sm:px-6">
        <h1 className="font-display text-2xl font-bold text-indigo-950 dark:text-white">
          Opportunity not found
        </h1>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
          The scheme you’re looking for may have moved or the link is incorrect.
        </p>
        <Link
          to="/dashboard"
          className="mt-6 inline-flex items-center gap-2 rounded-xl bg-indigo-950 px-4 py-2.5 text-sm font-semibold text-white dark:bg-teal-600"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to matches
        </Link>
      </div>
    );
  }

  const match = evaluateOpportunity(opportunity, profile);
  const planItem = savedPlan.find((item) => item.opportunityId === opportunity.id);
  const isSaved = Boolean(planItem);
  const checkedDocs = planItem?.checkedDocs ?? [];
  const docReadiness =
    opportunity.documents.length > 0
      ? Math.round((checkedDocs.length / opportunity.documents.length) * 100)
      : 100;

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({
          title: opportunity.name,
          text: `${opportunity.name} — ${opportunity.benefitSummary} (via VidyāPath)`,
          url: shareUrl,
        });
        return;
      } catch {
        // Fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <Link
        to="/dashboard"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-indigo-950 dark:text-slate-400 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back to all matches
      </Link>

      {/* Header Card */}
      <section className="mt-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <ProviderBadge type={opportunity.providerType} />
            <TypeBadge type={opportunity.opportunityType} />
          </div>
          <MatchBadge status={match.status} />
        </div>

        <h1 className="mt-4 font-display text-2xl font-bold text-indigo-950 sm:text-3xl dark:text-white">
          {opportunity.name}
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-600 dark:text-slate-400">
          {opportunity.providerName}
        </p>

        <p className="mt-4 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
          {opportunity.description}
        </p>

        {/* Key Metadata Grid */}
        <div className="mt-6 grid gap-3 rounded-xl border border-slate-100 bg-slate-50 p-4 sm:grid-cols-3 dark:border-slate-800 dark:bg-slate-800/50">
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Benefit
            </span>
            <p className="mt-0.5 text-sm font-bold text-indigo-950 dark:text-white">
              {opportunity.benefitSummary}
            </p>
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Deadline
            </span>
            <div className="mt-1">
              <DeadlineBadge deadline={opportunity.deadline} />
            </div>
            {opportunity.deadlineNote && (
              <p className="mt-1 text-[11px] text-slate-500 dark:text-slate-400">
                {opportunity.deadlineNote}
              </p>
            )}
          </div>
          <div>
            <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
              Official source &amp; verification
            </span>
            <p className="mt-0.5 text-xs font-semibold text-slate-800 dark:text-slate-200">
              {opportunity.isVerified ? 'Reviewed by VidyāPath' : 'Not yet reviewed by VidyāPath'}
            </p>
            {opportunity.lastVerified && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Last verified: {formatDeadlineDisplay(opportunity.lastVerified)}</p>}
            {opportunity.lastCheckedAt && <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">Source checked: {new Date(opportunity.lastCheckedAt).toLocaleDateString()}</p>}
            {opportunity.sourceUrl && <a href={opportunity.sourceUrl} target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex text-[11px] font-medium text-teal-700 underline dark:text-teal-400">View source page</a>}
            {opportunity.verifyDetailsNote && (
              <p className="mt-0.5 text-[11px] font-medium text-amber-700 dark:text-amber-400">
                Verify details on the official site
              </p>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <a
            href={opportunity.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-950 px-5 py-3 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-800 dark:bg-teal-600 dark:hover:bg-teal-500"
          >
            <span>Apply on official website</span>
            <ExternalLink className="h-4 w-4" aria-hidden="true" />
          </a>

          <button
            type="button"
            onClick={() => toggleSaveOpportunity(opportunity.id)}
            aria-pressed={isSaved}
            className={`inline-flex items-center gap-1.5 rounded-xl px-4 py-3 text-sm font-semibold transition-colors ${
              isSaved
                ? 'bg-teal-50 text-teal-800 ring-1 ring-inset ring-teal-600/30 dark:bg-teal-950/70 dark:text-teal-300'
                : 'border border-slate-300 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
            }`}
          >
            {isSaved ? (
              <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Bookmark className="h-4 w-4" aria-hidden="true" />
            )}
            {isSaved ? 'Saved to My Plan' : 'Save to My Plan'}
          </button>

          <button
            type="button"
            onClick={() => downloadIcsReminder(opportunity)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            <CalendarPlus className="h-4 w-4 text-teal-600 dark:text-teal-400" aria-hidden="true" />
            Add reminder (.ics)
          </button>

          <button
            type="button"
            onClick={handleShare}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            {copied ? (
              <Check className="h-4 w-4 text-teal-600" aria-hidden="true" />
            ) : (
              <Share2 className="h-4 w-4" aria-hidden="true" />
            )}
            {copied ? 'Link copied' : 'Share'}
          </button>
        </div>

        {/* Mandatory Disclaimer */}
        <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs text-amber-950 dark:border-amber-900/60 dark:bg-amber-950/30 dark:text-amber-200">
          <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-amber-700 dark:text-amber-400" aria-hidden="true" />
          <p>
            <strong>You may be eligible.</strong> VidyāPath does not accept applications or guarantee selection. The organisation running each scheme makes the final decision. Always verify latest dates and rules on{' '}
            <a
              href={opportunity.officialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold"
            >
              {opportunity.officialUrl}
            </a>
            .
          </p>
        </div>
      </section>

      {/* Eligibility Checklist */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
          Eligibility checklist (using your profile)
        </h2>
        <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
          Every rule is checked transparently against your saved profile.
        </p>

        <ul className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
          {match.reasons.map((reason) => (
            <li
              key={reason.key}
              className="flex flex-col gap-2 py-3.5 sm:flex-row sm:items-center sm:justify-between"
            >
              <div className="flex items-start gap-3">
                {reason.status === 'match' && (
                  <CheckCircle2
                    className="mt-0.5 h-5 w-5 shrink-0 text-teal-600 dark:text-teal-400"
                    aria-label="Matches"
                  />
                )}
                {reason.status === 'mismatch' && (
                  <XCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-rose-600 dark:text-rose-400"
                    aria-label="Does not match"
                  />
                )}
                {reason.status === 'unknown' && (
                  <HelpCircle
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400"
                    aria-label="Missing info"
                  />
                )}
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                    {reason.label}
                  </span>
                  <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
                    {reason.message}
                  </p>
                </div>
              </div>

              {reason.status === 'unknown' &&
                reason.profileFieldStep &&
                reason.profileFieldId && (
                  <Link
                    to={`/profile?step=${reason.profileFieldStep}&field=${reason.profileFieldId}`}
                    className="inline-flex shrink-0 items-center gap-1 self-start rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-950 hover:bg-amber-100 sm:self-center dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
                  >
                    Add this to improve your match →
                  </Link>
                )}
            </li>
          ))}
        </ul>

        {match.missingFields.length > 0 && (
          <div className="mt-4 flex items-center gap-2 rounded-xl bg-slate-50 p-3 text-xs text-slate-600 dark:bg-slate-800/60 dark:text-slate-300">
            <AlertTriangle className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
            <span>
              Add {match.missingFields.length} missing detail(s) above to confirm whether this is a Likely match.
            </span>
          </div>
        )}
      </section>

      {/* Documents & How to Apply */}
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-bold text-indigo-950 dark:text-white">
              Required documents
            </h2>
            <span className="rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 dark:bg-teal-950/70 dark:text-teal-300">
              {docReadiness}% ready
            </span>
          </div>
          <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            Tick off documents as you gather them (saved automatically to My Plan).
          </p>

          <ul className="mt-4 space-y-2.5">
            {opportunity.documents.map((doc) => {
              const checked = checkedDocs.includes(doc);
              return (
                <li key={doc}>
                  <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-100 p-2.5 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50">
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={() => toggleDocumentChecked(opportunity.id, doc)}
                      className="mt-0.5 h-4 w-4 rounded border-slate-300 text-teal-600 focus:ring-teal-500"
                    />
                    <span
                      className={`text-sm ${
                        checked
                          ? 'text-slate-400 line-through dark:text-slate-500'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {doc}
                    </span>
                  </label>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-lg font-bold text-indigo-950 dark:text-white">
            How to apply
          </h2>
          <ol className="mt-4 space-y-3">
            {opportunity.howToApply.map((stepText, idx) => (
              <li key={idx} className="flex items-start gap-3 text-sm text-slate-700 dark:text-slate-300">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-indigo-50 text-xs font-bold text-indigo-900 dark:bg-indigo-950 dark:text-indigo-200">
                  {idx + 1}
                </span>
                <span className="leading-relaxed">{stepText}</span>
              </li>
            ))}
          </ol>
        </section>
      </div>
    </div>
  );
}
