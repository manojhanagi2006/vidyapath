import { useState, type FormEvent } from 'react';
import { api } from '../lib/api';

export function SubmitOpportunityPage() {
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setError(''); setMessage(''); setBusy(true);
    const form = event.currentTarget;
    const data = new FormData(form);
    const payload: Record<string, unknown> = Object.fromEntries(data.entries());
    payload.benefitAmountAnnual = Number(payload.benefitAmountAnnual || 0);
    payload.verifyDetailsNote = true;
    payload.criteria = {};
    payload.documents = [];
    payload.howToApply = [];
    try {
      const result = await api.submitOpportunity(payload);
      setMessage(result.message); form.reset();
    } catch (e) { setError(e instanceof Error ? e.message : 'Submission failed.'); }
    finally { setBusy(false); }
  }
  const field = 'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900';
  return <div className="mx-auto max-w-2xl px-4 py-10 sm:px-6">
    <h1 className="font-display text-2xl font-bold text-indigo-950 dark:text-white">Submit an opportunity</h1>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Providers can suggest a listing. An administrator checks the source and details before it appears publicly.</p>
    <form onSubmit={submit} className="mt-6 grid gap-4 rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
      <label className="grid gap-1 text-sm">Opportunity name<input required name="name" className={field} /></label>
      <label className="grid gap-1 text-sm">Provider / organization<input required name="providerName" className={field} /></label>
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="grid gap-1 text-sm">Provider type<select name="providerType" className={field}><option value="private">Private</option><option value="csr">CSR</option><option value="central">Central government</option><option value="state">State government</option></select></label>
        <label className="grid gap-1 text-sm">Listing type<select name="opportunityType" className={field}><option value="scholarship">Scholarship</option><option value="internship">Internship</option><option value="job">Job</option><option value="exam">Exam</option><option value="scheme">Scheme</option></select></label>
      </div>
      <label className="grid gap-1 text-sm">Benefit / compensation summary<input required name="benefitSummary" className={field} placeholder="e.g. Up to ₹50,000 per year" /></label>
      <label className="grid gap-1 text-sm">Annual benefit amount (₹, if known)<input name="benefitAmountAnnual" type="number" min="0" className={field} defaultValue="0" /></label>
      <label className="grid gap-1 text-sm">Deadline (YYYY-MM-DD or rolling)<input required name="deadline" className={field} placeholder="rolling" /></label>
      <label className="grid gap-1 text-sm">Official application URL<input required type="url" name="officialUrl" className={field} /></label>
      <label className="grid gap-1 text-sm">Source / announcement URL<input required type="url" name="sourceUrl" className={field} /></label>
      <label className="grid gap-1 text-sm">Description<textarea required name="description" rows={4} className={field} /></label>
      <label className="grid gap-1 text-sm">Contact email (optional)<input type="email" name="contactEmail" className={field} /></label>
      {message && <p role="status" className="text-sm text-teal-700">{message}</p>}{error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
      <button disabled={busy} className="rounded-lg bg-indigo-950 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Sending…' : 'Send for review'}</button>
    </form>
  </div>;
}
