import { AlertCircle, CheckCircle2, Clock, HelpCircle, XCircle } from 'lucide-react';
import { daysUntilDeadline, formatDeadlineDisplay } from '../lib/utils';
import type { MatchGroup, OpportunityType, ProviderType } from '../types';

export function MatchBadge({ status }: { status: MatchGroup }) {
  if (status === 'likely') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 px-2.5 py-0.5 text-xs font-semibold text-teal-800 ring-1 ring-inset ring-teal-600/20 dark:bg-teal-950/70 dark:text-teal-300 dark:ring-teal-500/30">
        <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
        Likely match
      </span>
    );
  }
  if (status === 'possible') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-semibold text-amber-900 ring-1 ring-inset ring-amber-600/25 dark:bg-amber-950/60 dark:text-amber-300 dark:ring-amber-500/30">
        <HelpCircle className="h-3.5 w-3.5" aria-hidden="true" />
        Possible match
      </span>
    );
  }
  if (status === 'closed') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600 ring-1 ring-inset ring-slate-300 dark:bg-slate-800 dark:text-slate-400 dark:ring-slate-700">
        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
        Closed
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/60 dark:text-rose-300 dark:ring-rose-500/30">
      <XCircle className="h-3.5 w-3.5" aria-hidden="true" />
      Not matched
    </span>
  );
}

export function DeadlineBadge({ deadline }: { deadline: string }) {
  const days = daysUntilDeadline(deadline);

  if (deadline === 'rolling') {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300">
        <Clock className="h-3 w-3" aria-hidden="true" />
        Rolling deadline
      </span>
    );
  }

  if (days !== null && days < 0) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-600 dark:bg-slate-800 dark:text-slate-400">
        <Clock className="h-3 w-3" aria-hidden="true" />
        Closed ({formatDeadlineDisplay(deadline)})
      </span>
    );
  }

  if (days !== null && days <= 14) {
    return (
      <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-800 ring-1 ring-inset ring-rose-600/20 dark:bg-rose-950/70 dark:text-rose-300 dark:ring-rose-500/30">
        <AlertCircle className="h-3 w-3" aria-hidden="true" />
        {days === 0 ? 'Closes today' : `${days}d left`} · {formatDeadlineDisplay(deadline)}
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
      <Clock className="h-3 w-3" aria-hidden="true" />
      Due {formatDeadlineDisplay(deadline)}
    </span>
  );
}

export function ProviderBadge({ type }: { type: ProviderType }) {
  const map: Record<ProviderType, { label: string; cls: string }> = {
    central: {
      label: 'Central Govt',
      cls: 'bg-indigo-50 text-indigo-800 dark:bg-indigo-950/70 dark:text-indigo-300',
    },
    state: {
      label: 'State Govt',
      cls: 'bg-sky-50 text-sky-800 dark:bg-sky-950/70 dark:text-sky-300',
    },
    csr: {
      label: 'CSR',
      cls: 'bg-amber-50 text-amber-900 dark:bg-amber-950/70 dark:text-amber-300',
    },
    private: {
      label: 'Private',
      cls: 'bg-purple-50 text-purple-800 dark:bg-purple-950/70 dark:text-purple-300',
    },
  };
  const info = map[type];
  return (
    <span className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-semibold ${info.cls}`}>
      {info.label}
    </span>
  );
}

export function TypeBadge({ type }: { type: OpportunityType }) {
  const labels: Record<OpportunityType, string> = {
    scholarship: 'Scholarship',
    exam: 'Entrance Exam',
    scheme: 'Welfare Scheme',
    internship: 'Internship',
    job: 'Job',
  };
  return (
    <span className="inline-flex items-center rounded-md border border-slate-200 px-2 py-0.5 text-[11px] font-medium text-slate-600 dark:border-slate-700 dark:text-slate-300">
      {labels[type]}
    </span>
  );
}
