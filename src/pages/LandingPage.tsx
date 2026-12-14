import { motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  ExternalLink,
  FileCheck2,
  Lock,
  ShieldCheck,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { useT } from '../i18n/translations';
import { useAppStore } from '../store/useAppStore';

export function LandingPage() {
  const { loadDemoProfile, language } = useAppStore();
  const t = useT(language);
  const navigate = useNavigate();
  const reduceMotion = useReducedMotion();

  const handleDemoClick = () => {
    loadDemoProfile();
    navigate('/dashboard');
  };

  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-slate-200/80 bg-gradient-to-b from-indigo-950 via-indigo-950 to-slate-900 py-16 text-white sm:py-24 dark:border-slate-800">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-24 right-0 h-80 w-80 rounded-full bg-teal-500/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute bottom-0 left-0 h-64 w-64 rounded-full bg-amber-500/10 blur-3xl"
        />

        <div className="relative mx-auto max-w-5xl px-4 sm:px-6">
          <motion.div
            initial={reduceMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-3xl"
          >
            <span className="inline-flex items-center gap-1.5 rounded-full border border-teal-400/30 bg-teal-500/10 px-3 py-1 text-xs font-semibold text-teal-300">
              <Sparkles className="h-3.5 w-3.5 text-amber-400" aria-hidden="true" />
              {t('heroBadge')}
            </span>

            <h1 className="mt-5 font-display text-3xl font-bold leading-tight tracking-tight text-white sm:text-5xl">
              {t('heroTitle')}
            </h1>

            <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-200 sm:text-lg">
              {t('heroSubtitle')}
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3.5">
              <Link
                to="/profile"
                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-6 py-3.5 text-sm font-bold text-slate-950 shadow-sm transition-colors hover:bg-amber-400"
              >
                <span>{t('ctaFind')}</span>
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>

              <button
                type="button"
                onClick={handleDemoClick}
                className="inline-flex items-center gap-2 rounded-xl border border-white/25 bg-white/10 px-5 py-3.5 text-sm font-semibold text-white backdrop-blur-xs transition-colors hover:bg-white/20"
              >
                <Sparkles className="h-4 w-4 text-amber-300" aria-hidden="true" />
                <span>{t('ctaDemo')}</span>
              </button>
            </div>
            <p className="mt-3 text-xs text-slate-300">
              Demo profile: 2nd-year B.Tech CSE student · Karnataka · OBC · 78% · ₹2–4L family income
            </p>
          </motion.div>
        </div>
      </section>

      {/* Stats Strip */}
      <section className="border-b border-slate-200 bg-white py-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid max-w-5xl gap-6 px-4 sm:grid-cols-3 sm:px-6">
          <div>
            <p className="font-display text-2xl font-bold text-indigo-950 dark:text-white">
              {t('stat1')}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{t('stat1Sub')}</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-teal-700 dark:text-teal-400">
              {t('stat2')}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{t('stat2Sub')}</p>
          </div>
          <div>
            <p className="font-display text-2xl font-bold text-amber-600 dark:text-amber-400">
              {t('stat3')}
            </p>
            <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{t('stat3Sub')}</p>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section className="mx-auto max-w-5xl px-4 py-14 sm:px-6">
        <h2 className="font-display text-2xl font-bold text-indigo-950 sm:text-3xl dark:text-white">
          {t('howItWorksTitle')}
        </h2>

        <div className="mt-8 grid gap-6 md:grid-cols-3">
          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-50 text-indigo-900 dark:bg-indigo-950 dark:text-indigo-300">
              <UserCheck className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-indigo-950 dark:text-white">
              {t('howStep1Title')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t('howStep1Desc')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal-50 text-teal-700 dark:bg-teal-950 dark:text-teal-300">
              <Compass className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-indigo-950 dark:text-white">
              {t('howStep2Title')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t('howStep2Desc')}
            </p>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700 dark:bg-amber-950 dark:text-amber-300">
              <ExternalLink className="h-5 w-5" aria-hidden="true" />
            </div>
            <h3 className="mt-4 font-display text-lg font-bold text-indigo-950 dark:text-white">
              {t('howStep3Title')}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t('howStep3Desc')}
            </p>
          </div>
        </div>
      </section>

      {/* Impact & Trust */}
      <section className="border-t border-slate-200 bg-white py-14 dark:border-slate-800 dark:bg-slate-900">
        <div className="mx-auto grid max-w-5xl gap-8 px-4 md:grid-cols-2 sm:px-6">
          <div className="rounded-2xl border border-slate-200 bg-slate-50 p-6 dark:border-slate-800 dark:bg-slate-800/40">
            <div className="flex items-center gap-2 text-teal-700 dark:text-teal-400">
              <FileCheck2 className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider">Impact</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-indigo-950 dark:text-white">
              {t('impactTitle')}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-slate-600 dark:text-slate-300">
              {t('impactDesc')}
            </p>
          </div>

          <div className="rounded-2xl border border-teal-200/80 bg-teal-50/40 p-6 dark:border-teal-900/60 dark:bg-teal-950/20">
            <div className="flex items-center gap-2 text-indigo-900 dark:text-indigo-300">
              <ShieldCheck className="h-5 w-5" aria-hidden="true" />
              <span className="text-xs font-bold uppercase tracking-wider">Trust &amp; Privacy</span>
            </div>
            <h2 className="mt-2 font-display text-xl font-bold text-indigo-950 dark:text-white">
              {t('trustTitle')}
            </h2>
            <ul className="mt-3 space-y-2 text-sm text-slate-700 dark:text-slate-300">
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>{t('trustBullet1')}</span>
              </li>
              <li className="flex items-start gap-2">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>{t('trustBullet2')}</span>
              </li>
              <li className="flex items-start gap-2">
                <Lock className="mt-0.5 h-4 w-4 shrink-0 text-teal-600" aria-hidden="true" />
                <span>{t('trustBullet3')}</span>
              </li>
            </ul>
            <Link
              to="/trust"
              className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-teal-700 hover:underline dark:text-teal-400"
            >
              Read how our matching engine works →
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
