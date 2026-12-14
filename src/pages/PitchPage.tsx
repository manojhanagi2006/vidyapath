import { CheckCircle2, Layers, Rocket, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useAppStore } from '../store/useAppStore';

export function PitchPage() {
  const opportunityCount = useAppStore((state) => state.opportunities.length);
  return (
    <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6">
      <div className="rounded-3xl bg-indigo-950 p-8 text-white shadow-md">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-300">
          <Sparkles className="h-3.5 w-3.5" />
          Hackathon Pitch Summary
        </span>
        <h1 className="mt-3 font-display text-3xl font-bold sm:text-4xl">
          VidyāPath — Every opportunity that fits you, in one place.
        </h1>
        <p className="mt-3 max-w-2xl text-sm leading-relaxed text-slate-200">
          A privacy-first, deterministic opportunity-matching platform helping Indian students discover scholarships, entrance exams, and welfare schemes across central, state, private, and CSR portals.
        </p>
      </div>

      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
            The Problem
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Information is scattered across 100+ portals (NSP, State SSPs, NTA, CSR foundations). Students miss deadlines or fail to discover schemes because eligibility rules are buried in PDFs and vary by state, category, income, and stream.
          </p>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
          <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
            Our Solution
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
            Build one local-first profile and instantly see {opportunityCount}+ curated opportunities grouped into Likely, Possible, and Closing Soon — with per-criterion explanations, document readiness checklists, .ics reminders, and direct official links.
          </p>
        </section>
      </div>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400">
          <Layers className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
            Why Judges Trust It
          </h2>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm text-slate-700 dark:text-slate-300">
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>Pure, unit-tested TypeScript matching engine (18 Vitest cases).</span>
          </div>
          <div className="flex items-start gap-2">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>Zero fabricated links; “You may be eligible” disclaimer on every page.</span>
          </div>
          <div className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" />
            <span>Bilingual (English + हिंदी), dark mode, mobile-first (360px+).</span>
          </div>
        </div>
      </section>

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-amber-600">
          <Rocket className="h-5 w-5" />
          <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
            Post-Hackathon Roadmap
          </h2>
        </div>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2 text-sm text-slate-700 dark:text-slate-300">
          <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <strong>1. Optional OTP Login &amp; Sync:</strong> Sync saved plans across devices when students opt in.
          </li>
          <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <strong>2. WhatsApp &amp; SMS Deadline Alerts:</strong> 14-day and 3-day nudges for low-bandwidth users.
          </li>
          <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <strong>3. Verified Provider Feeds:</strong> Direct RSS/API partnerships with CSR foundations &amp; state portals.
          </li>
          <li className="rounded-xl bg-slate-50 p-3 dark:bg-slate-800/50">
            <strong>4. More Languages &amp; Counsellor Mode:</strong> Kannada, Tamil, Marathi, Bengali + school counsellor dashboards.
          </li>
        </ul>
      </section>

      <div className="mt-6 flex gap-3">
        <Link
          to="/"
          className="rounded-xl bg-indigo-950 px-5 py-2.5 text-sm font-semibold text-white dark:bg-teal-600"
        >
          Back to Landing Page
        </Link>
        <Link
          to="/dashboard"
          className="rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
        >
          Open Live Dashboard
        </Link>
      </div>
    </div>
  );
}
