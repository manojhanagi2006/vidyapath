import { CheckCircle2, HelpCircle, Lock, ShieldCheck, XCircle } from 'lucide-react';
import { Link } from 'react-router-dom';

export function TrustPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
      <h1 className="font-display text-3xl font-bold text-indigo-950 dark:text-white">
        How We Match &amp; Our Privacy Promise
      </h1>
      <p className="mt-2 text-base text-slate-600 dark:text-slate-300">
        VidyāPath uses a deterministic, rule-based matching engine — no black-box scoring, no hidden ads, and no data collection.
      </p>

      {/* Transparent Rules */}
      <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
          1. Three-state eligibility evaluation
        </h2>
        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
          For every opportunity, VidyāPath checks each criterion (education level, stream, marks, exam year validity, domicile state, income ceiling, category, age, gender, and parent occupation) and assigns one of three states:
        </p>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-4 dark:border-teal-900 dark:bg-teal-950/30">
            <div className="flex items-center gap-1.5 font-semibold text-teal-800 dark:text-teal-300">
              <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
              Likely match
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              Every rule on the scheme matches your profile and the deadline is still open.
            </p>
          </div>
          <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-4 dark:border-amber-900 dark:bg-amber-950/30">
            <div className="flex items-center gap-1.5 font-semibold text-amber-900 dark:text-amber-300">
              <HelpCircle className="h-4 w-4" aria-hidden="true" />
              Possible match
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              No disqualifying mismatches, but one or more fields were skipped, marked “Prefer not to say”, or overlap an income boundary.
            </p>
          </div>
          <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-4 dark:border-rose-900 dark:bg-rose-950/30">
            <div className="flex items-center gap-1.5 font-semibold text-rose-800 dark:text-rose-300">
              <XCircle className="h-4 w-4" aria-hidden="true" />
              Not matched
            </div>
            <p className="mt-1.5 text-xs text-slate-600 dark:text-slate-300">
              At least one hard rule (such as state domicile or minimum marks) does not match. You can still expand “Why not?” to inspect it.
            </p>
          </div>
        </div>
      </section>

      {/* Privacy */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400">
          <Lock className="h-5 w-5" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
            2. Privacy by architecture
          </h2>
        </div>
        <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-600 dark:text-slate-300">
          <li>Your profile and saved plan live exclusively in your browser’s <code>localStorage</code>.</li>
          <li>Sensitive fields (caste/category, gender, household income) are always optional and include a “Prefer not to say” option.</li>
          <li>You can export your profile as JSON or erase all data in one click from the Profile page.</li>
        </ul>
      </section>

      {/* Responsible Guidance */}
      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300">
          <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
            3. Responsible guidance &amp; verification
          </h2>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
          Matches are guidance, not guarantees. Scheme rules, income caps, and closing dates can be updated by government departments or CSR foundations at any time. Always confirm final eligibility on the official website linked on each opportunity page.
        </p>
        <div className="mt-5">
          <Link
            to="/dashboard"
            className="inline-flex items-center rounded-xl bg-indigo-950 px-4 py-2.5 text-sm font-semibold text-white dark:bg-teal-600"
          >
            Back to my matches
          </Link>
        </div>
      </section>
    </div>
  );
}
