import {
  BookmarkX,
  CalendarPlus,
  Compass,
  ExternalLink,
  FileCheck2,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { DeadlineBadge, ProviderBadge } from '../components/StatusBadge';
import { daysUntilDeadline, downloadIcsReminder } from '../lib/utils';
import { useAppStore } from '../store/useAppStore';
import type { PlanStage } from '../types';

const STAGES: { value: PlanStage; label: string }[] = [
  { value: 'saved', label: 'Saved' },
  { value: 'preparing', label: 'Preparing documents' },
  { value: 'applied', label: 'Applied (self-marked)' },
  { value: 'result_awaited', label: 'Result awaited' },
];

export function MyPlanPage() {
  const { savedPlan, setPlanStage, toggleSaveOpportunity, opportunities } = useAppStore();

  const itemsWithOpp = savedPlan
    .map((item) => {
      const opp = opportunities.find((o) => o.id === item.opportunityId);
      if (!opp) return null;
      const totalDocs = opp.documents.length;
      const readyPct =
        totalDocs > 0 ? Math.round((item.checkedDocs.length / totalDocs) * 100) : 100;
      return { item, opp, readyPct };
    })
    .filter((x): x is NonNullable<typeof x> => x !== null)
    .sort((a, b) => {
      const da = a.opp.deadline === 'rolling' ? 9999 : (daysUntilDeadline(a.opp.deadline) ?? 9999);
      const db = b.opp.deadline === 'rolling' ? 9999 : (daysUntilDeadline(b.opp.deadline) ?? 9999);
      return da - db;
    });

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-indigo-950 sm:text-3xl dark:text-white">
            My Plan
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            Track saved opportunities, document readiness, and deadlines in one timeline.
          </p>
        </div>
        <Link
          to="/dashboard"
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
        >
          <Compass className="h-4 w-4 text-teal-600" aria-hidden="true" />
          Browse more matches
        </Link>
      </div>

      {itemsWithOpp.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
          <FileCheck2 className="mx-auto h-10 w-10 text-slate-400" aria-hidden="true" />
          <h2 className="mt-3 font-display text-lg font-bold text-indigo-950 dark:text-white">
            Your plan is empty
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Save any scholarship, exam, or scheme from your matches to track documents and deadlines here.
          </p>
          <Link
            to="/dashboard"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-indigo-950 px-4 py-2.5 text-sm font-semibold text-white dark:bg-teal-600"
          >
            Explore matches
          </Link>
        </div>
      ) : (
        <div className="mt-6 space-y-4">
          {itemsWithOpp.map(({ item, opp, readyPct }) => (
            <article
              key={opp.id}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <ProviderBadge type={opp.providerType} />
                    <DeadlineBadge deadline={opp.deadline} />
                  </div>
                  <h2 className="font-display text-lg font-bold text-indigo-950 dark:text-white">
                    <Link
                      to={`/opportunity/${opp.id}`}
                      className="hover:text-teal-700 dark:hover:text-teal-400"
                    >
                      {opp.name}
                    </Link>
                  </h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    {opp.providerName} · {opp.benefitSummary}
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <label className="sr-only" htmlFor={`stage-${opp.id}`}>
                    Application status for {opp.name}
                  </label>
                  <select
                    id={`stage-${opp.id}`}
                    value={item.stage}
                    onChange={(e) => setPlanStage(opp.id, e.target.value as PlanStage)}
                    className="rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  >
                    {STAGES.map((st) => (
                      <option key={st.value} value={st.value}>
                        {st.label}
                      </option>
                    ))}
                  </select>

                  <button
                    type="button"
                    onClick={() => downloadIcsReminder(opp)}
                    title="Download calendar reminder (.ics)"
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                  >
                    <CalendarPlus className="h-3.5 w-3.5 text-teal-600" aria-hidden="true" />
                    Reminder
                  </button>

                  <a
                    href={opp.officialUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 rounded-xl bg-indigo-950 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-800 dark:bg-teal-600"
                  >
                    Apply <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => toggleSaveOpportunity(opp.id)}
                    aria-label={`Remove ${opp.name} from My Plan`}
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-950/50"
                  >
                    <BookmarkX className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              {/* Document Readiness Progress */}
              <div className="mt-4 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-medium text-slate-600 dark:text-slate-400">
                    Document readiness ({item.checkedDocs.length}/{opp.documents.length} ready)
                  </span>
                  <div className="flex items-center gap-3">
                    <span className="font-bold text-teal-700 dark:text-teal-400">
                      {readyPct}%
                    </span>
                    <Link
                      to={`/opportunity/${opp.id}`}
                      className="font-semibold text-indigo-900 hover:underline dark:text-indigo-300"
                    >
                      Update checklist →
                    </Link>
                  </div>
                </div>
                <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-teal-600 transition-all"
                    style={{ width: `${readyPct}%` }}
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
