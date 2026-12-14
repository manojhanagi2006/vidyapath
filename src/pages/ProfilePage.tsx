import {
  CheckCircle2,
  Download,
  Info,
  Lock,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
  CATEGORY_OPTIONS,
  COURSE_SUGGESTIONS,
  EDUCATION_LEVELS,
  GENDER_OPTIONS,
  INCOME_BANDS,
  INDIAN_STATES,
  INSTITUTION_TYPES,
  PARENT_OCCUPATIONS,
} from '../data/constants';
import { useT } from '../i18n/translations';
import { calculateProfileCompleteness } from '../lib/utils';
import { useAppStore } from '../store/useAppStore';
import type { CategoryOption, EducationLevel, GenderOption, IncomeBand, InstitutionType, ParentOccupation } from '../types';

export function ProfilePage() {
  const { profile, updateProfile, resetAllData, loadDemoProfile, language } = useAppStore();
  const t = useT(language);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const initialStep = Number(searchParams.get('step')) || 1;
  const [step, setStep] = useState<number>(Math.min(Math.max(initialStep, 1), 4));
  const [confirmDelete, setConfirmDelete] = useState(false);

  useEffect(() => {
    const paramStep = Number(searchParams.get('step'));
    if (paramStep >= 1 && paramStep <= 4) {
      setStep(paramStep);
    }
    const fieldId = searchParams.get('field');
    if (fieldId) {
      setTimeout(() => {
        const el = document.getElementById(`field-${fieldId}`);
        el?.focus();
        el?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 100);
    }
  }, [searchParams]);

  const completeness = calculateProfileCompleteness(profile);

  const steps = [
    { id: 1, label: t('step1') },
    { id: 2, label: t('step2') },
    { id: 3, label: t('step3') },
    { id: 4, label: t('step4') },
  ];

  const handleCategoryToggle = (cat: CategoryOption) => {
    if (cat === 'prefer_not_to_say') {
      updateProfile({
        categories: profile.categories.includes('prefer_not_to_say')
          ? []
          : ['prefer_not_to_say'],
      });
      return;
    }
    const withoutPrefer = profile.categories.filter((c) => c !== 'prefer_not_to_say');
    const exists = withoutPrefer.includes(cat);
    updateProfile({
      categories: exists
        ? withoutPrefer.filter((c) => c !== cat)
        : [...withoutPrefer, cat],
    });
  };

  const handleExportJson = () => {
    const blob = new Blob([JSON.stringify(profile, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'vidyapath-profile.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCgpaChange = (val: string) => {
    if (val === '') {
      updateProfile({ cgpaValue: null, marksPercent: null });
      return;
    }
    const num = Math.min(10, Math.max(0, Number(val)));
    // Standard Indian university conversion (CGPA * 9.5, capped at 100)
    const converted = Math.min(100, Math.round(num * 9.5 * 10) / 10);
    updateProfile({ cgpaValue: num, marksPercent: converted });
  };

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold text-indigo-950 sm:text-3xl dark:text-white">
            {t('profileTitle')}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
            {t('profileSubtitle')}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            loadDemoProfile();
            navigate('/dashboard');
          }}
          className="inline-flex items-center gap-1.5 self-start rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2 text-xs font-semibold text-amber-900 hover:bg-amber-100 dark:border-amber-700/60 dark:bg-amber-950/50 dark:text-amber-200 dark:hover:bg-amber-950"
        >
          <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
          {t('ctaDemo')}
        </button>
      </div>

      {/* Completeness Meter */}
      <section
        aria-label={t('completenessTitle')}
        className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-slate-900"
      >
        <div className="flex items-center justify-between text-sm">
          <span className="font-semibold text-indigo-950 dark:text-white">
            {t('completenessTitle')}: {completeness.percent}%
          </span>
          <span className="text-xs text-slate-500 dark:text-slate-400">
            {completeness.filledCount} / {completeness.totalCount} fields
          </span>
        </div>
        <div className="mt-2 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
          <div
            className="h-full rounded-full bg-teal-600 transition-all duration-300"
            style={{ width: `${completeness.percent}%` }}
          />
        </div>
        <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
          {t('completenessHelp')}
        </p>
      </section>

      {/* Stepper */}
      <nav aria-label="Profile steps" className="mt-6">
        <ol className="grid grid-cols-4 gap-2">
          {steps.map((s) => {
            const active = s.id === step;
            const passed = s.id < step;
            return (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => setStep(s.id)}
                  className={`flex w-full items-center justify-center gap-1.5 rounded-xl border px-2 py-2.5 text-xs font-semibold transition-colors sm:text-sm ${
                    active
                      ? 'border-indigo-950 bg-indigo-950 text-white dark:border-teal-500 dark:bg-teal-600'
                      : passed
                        ? 'border-teal-200 bg-teal-50 text-teal-800 dark:border-teal-800 dark:bg-teal-950/60 dark:text-teal-300'
                        : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300'
                  }`}
                >
                  {passed ? (
                    <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
                  ) : (
                    <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full border border-current text-[10px]">
                      {s.id}
                    </span>
                  )}
                  <span className="truncate">{s.label}</span>
                </button>
              </li>
            );
          })}
        </ol>
      </nav>

      {/* Wizard Form Card */}
      <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-xs dark:border-slate-800 dark:bg-slate-900">
        {step === 1 && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
              Step 1: {t('step1')}
            </h2>

            <div>
              <label htmlFor="field-level" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Current education level
              </label>
              <select
                id="field-level"
                value={profile.level}
                onChange={(e) => updateProfile({ level: e.target.value as EducationLevel | '' })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Select level (or skip)</option>
                {EDUCATION_LEVELS.map((lvl) => (
                  <option key={lvl.value} value={lvl.value}>
                    {language === 'hi' ? lvl.labelHi : lvl.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label htmlFor="field-course" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Course / Stream
              </label>
              <input
                id="field-course"
                type="text"
                list="course-suggestions"
                placeholder="e.g., B.Tech CSE, MBBS, Class 12 Science, B.Com"
                value={profile.course}
                onChange={(e) => updateProfile({ course: e.target.value })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <datalist id="course-suggestions">
                {COURSE_SUGGESTIONS.map((c) => (
                  <option key={c} value={c} />
                ))}
              </datalist>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="field-yearOfStudy" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Year of study
                </label>
                <select
                  id="field-yearOfStudy"
                  value={profile.yearOfStudy ?? ''}
                  onChange={(e) =>
                    updateProfile({
                      yearOfStudy: e.target.value ? Number(e.target.value) : null,
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">Select year (optional)</option>
                  {[1, 2, 3, 4, 5].map((y) => (
                    <option key={y} value={y}>
                      Year {y}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="field-institutionType" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Institution type
                </label>
                <select
                  id="field-institutionType"
                  value={profile.institutionType}
                  onChange={(e) =>
                    updateProfile({ institutionType: e.target.value as InstitutionType | '' })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">Select type (optional)</option>
                  {INSTITUTION_TYPES.map((inst) => (
                    <option key={inst.value} value={inst.value}>
                      {language === 'hi' ? inst.labelHi : inst.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-5">
            <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
              Step 2: {t('step2')}
            </h2>

            <div>
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Marks input format
              </span>
              <div className="mt-2 inline-flex rounded-xl border border-slate-200 bg-slate-50 p-1 dark:border-slate-700 dark:bg-slate-800">
                <button
                  type="button"
                  onClick={() => updateProfile({ marksInputMode: 'percent' })}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    profile.marksInputMode === 'percent'
                      ? 'bg-white text-indigo-950 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Percentage (%)
                </button>
                <button
                  type="button"
                  onClick={() => updateProfile({ marksInputMode: 'cgpa' })}
                  className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    profile.marksInputMode === 'cgpa'
                      ? 'bg-white text-indigo-950 shadow-xs dark:bg-slate-700 dark:text-white'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  CGPA (out of 10) → %
                </button>
              </div>
            </div>

            {profile.marksInputMode === 'percent' ? (
              <div>
                <label htmlFor="field-marksPercent" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Last qualifying exam percentage (%)
                </label>
                <input
                  id="field-marksPercent"
                  type="number"
                  min={0}
                  max={100}
                  step={0.1}
                  placeholder="e.g., 78"
                  value={profile.marksPercent ?? ''}
                  onChange={(e) =>
                    updateProfile({
                      marksPercent: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            ) : (
              <div>
                <label htmlFor="field-marksPercent" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  CGPA (10-point scale)
                </label>
                <input
                  id="field-marksPercent"
                  type="number"
                  min={0}
                  max={10}
                  step={0.1}
                  placeholder="e.g., 8.2"
                  value={profile.cgpaValue ?? ''}
                  onChange={(e) => handleCgpaChange(e.target.value)}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
                {profile.marksPercent !== null && (
                  <p className="mt-1.5 text-xs font-medium text-teal-700 dark:text-teal-400">
                    Converted equivalent (×9.5): {profile.marksPercent}%
                  </p>
                )}
              </div>
            )}

            <div>
              <label htmlFor="field-marksYear" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Year previous exam was passed
              </label>
              <input
                id="field-marksYear"
                type="number"
                min={2015}
                max={2027}
                placeholder="e.g., 2025"
                value={profile.marksYear ?? ''}
                onChange={(e) =>
                  updateProfile({
                    marksYear: e.target.value === '' ? null : Number(e.target.value),
                  })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <p className="mt-1.5 flex items-start gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal-600" aria-hidden="true" />
                <span>
                  {t('whyWeAsk')} Some scholarships (like CSSS or INSPIRE) only accept marks from the last 1–2 years.
                </span>
              </p>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
              Step 3: {t('step3')}
            </h2>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor="field-state" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  State / UT of domicile
                </label>
                <select
                  id="field-state"
                  value={profile.state}
                  onChange={(e) => updateProfile({ state: e.target.value })}
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  <option value="">Select state (optional)</option>
                  {INDIAN_STATES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                  <option value="prefer_not_to_say">Prefer not to say</option>
                </select>
                <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                  {t('whyWeAsk')} State portals (SSP, MahaDBT, SVMCM) require domicile.
                </p>
              </div>

              <div>
                <label htmlFor="field-age" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                  Age (years)
                </label>
                <input
                  id="field-age"
                  type="number"
                  min={12}
                  max={45}
                  placeholder="e.g., 19"
                  value={profile.age ?? ''}
                  onChange={(e) =>
                    updateProfile({
                      age: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>
            </div>

            {/* Gender */}
            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <label htmlFor="field-gender" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Gender
              </label>
              <select
                id="field-gender"
                value={profile.gender}
                onChange={(e) => updateProfile({ gender: e.target.value as GenderOption | '' })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Select (optional)</option>
                {GENDER_OPTIONS.map((g) => (
                  <option key={g.value} value={g.value}>
                    {language === 'hi' ? g.labelHi : g.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                <strong>{t('whyWeAsk')}</strong> Needed only to match women-focused schemes (e.g., AICTE Pragati, Kotak Kanya, Pudhumai Penn).{' '}
                <span className="text-teal-700 dark:text-teal-400">{t('optionalNote')}</span>
              </p>
            </div>

            {/* Categories */}
            <div
              id="field-categories"
              tabIndex={-1}
              className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40"
            >
              <span className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Category (multi-select)
              </span>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {CATEGORY_OPTIONS.map((cat) => {
                  const selected = profile.categories.includes(cat.value);
                  return (
                    <button
                      key={cat.value}
                      type="button"
                      aria-pressed={selected}
                      onClick={() => handleCategoryToggle(cat.value)}
                      className={`rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                        selected
                          ? 'border-teal-600 bg-teal-600 text-white'
                          : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {language === 'hi' ? cat.labelHi : cat.label}
                    </button>
                  );
                })}
              </div>
              <p className="mt-2.5 text-xs text-slate-600 dark:text-slate-400">
                <strong>{t('whyWeAsk')}</strong> Caste/category is asked <em>only</em> to filter government and CSR schemes reserved for specific categories.{' '}
                <span className="text-teal-700 dark:text-teal-400">{t('optionalNote')}</span>
              </p>
            </div>
          </div>
        )}

        {step === 4 && (
          <div className="space-y-6">
            <h2 className="font-display text-xl font-bold text-indigo-950 dark:text-white">
              Step 4: {t('step4')}
            </h2>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <label htmlFor="field-incomeBand" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Annual household income band
              </label>
              <select
                id="field-incomeBand"
                value={profile.incomeBand}
                onChange={(e) => updateProfile({ incomeBand: e.target.value as IncomeBand | '' })}
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Select income band (optional)</option>
                {INCOME_BANDS.map((band) => (
                  <option key={band.value} value={band.value}>
                    {language === 'hi' ? band.labelHi : band.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                <strong>{t('whyWeAsk')}</strong> Almost all scholarships have an income ceiling (e.g., ₹2.5L, ₹6L, or ₹8L).{' '}
                <span className="text-teal-700 dark:text-teal-400">{t('optionalNote')}</span>
              </p>
            </div>

            <div className="rounded-xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/40">
              <label htmlFor="field-parentOccupation" className="block text-sm font-semibold text-slate-800 dark:text-slate-200">
                Parent / Guardian occupation
              </label>
              <select
                id="field-parentOccupation"
                value={profile.parentOccupation}
                onChange={(e) =>
                  updateProfile({ parentOccupation: e.target.value as ParentOccupation | '' })
                }
                className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Select occupation (optional)</option>
                {PARENT_OCCUPATIONS.map((occ) => (
                  <option key={occ.value} value={occ.value}>
                    {language === 'hi' ? occ.labelHi : occ.label}
                  </option>
                ))}
              </select>
              <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">
                <strong>{t('whyWeAsk')}</strong> Unlocks special schemes for wards of farmers, daily-wage workers, or defence/CAPF personnel.{' '}
                <span className="text-teal-700 dark:text-teal-400">{t('optionalNote')}</span>
              </p>
            </div>
          </div>
        )}

        {/* Navigation buttons */}
        <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="flex items-center gap-2">
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep((s) => s - 1)}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                {t('prevStep')}
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-xl px-3 py-2.5 text-sm font-medium text-slate-600 underline-offset-4 hover:underline dark:text-slate-300"
            >
              Skip & view matches
            </button>
          </div>

          {step < 4 ? (
            <button
              type="button"
              onClick={() => setStep((s) => s + 1)}
              className="rounded-xl bg-indigo-950 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-800 dark:bg-teal-600 dark:hover:bg-teal-500"
            >
              {t('nextStep')}
            </button>
          ) : (
            <button
              type="button"
              onClick={() => navigate('/dashboard')}
              className="rounded-xl bg-teal-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-teal-500"
            >
              {t('saveAndViewMatches')}
            </button>
          )}
        </div>
      </div>

      {/* Privacy & Data Control Card */}
      <section
        aria-label={t('privacyTitle')}
        className="mt-8 rounded-2xl border border-teal-200/80 bg-teal-50/50 p-5 dark:border-teal-900/60 dark:bg-teal-950/30"
      >
        <div className="flex items-start gap-3">
          <Lock className="mt-0.5 h-5 w-5 shrink-0 text-teal-700 dark:text-teal-400" aria-hidden="true" />
          <div className="flex-1">
            <h3 className="font-display text-base font-bold text-indigo-950 dark:text-white">
              {t('privacyTitle')}
            </h3>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
              {t('privacyDesc')}
            </p>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <button
                type="button"
                onClick={handleExportJson}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
              >
                <Download className="h-3.5 w-3.5" aria-hidden="true" />
                {t('exportJson')}
              </button>

              {!confirmDelete ? (
                <button
                  type="button"
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-800 dark:text-rose-400"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  {t('deleteData')}
                </button>
              ) : (
                <div className="inline-flex items-center gap-2 rounded-lg bg-rose-50 px-3 py-1.5 dark:bg-rose-950/60">
                  <span className="text-xs font-medium text-rose-800 dark:text-rose-200">
                    Erase profile & saved plan?
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      resetAllData();
                      setConfirmDelete(false);
                    }}
                    className="rounded bg-rose-600 px-2 py-0.5 text-xs font-semibold text-white hover:bg-rose-700"
                  >
                    Confirm
                  </button>
                  <button
                    type="button"
                    onClick={() => setConfirmDelete(false)}
                    className="text-xs font-medium text-slate-600 dark:text-slate-300"
                  >
                    Cancel
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
