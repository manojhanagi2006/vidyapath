import { useState } from 'react';
import { api } from '../lib/api';
import type { Opportunity } from '../types';

export function AdminReviewPage() {
  const [token, setToken] = useState(() => sessionStorage.getItem('vidyapath_admin_token') ?? '');
  const [items, setItems] = useState<Opportunity[]>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  async function refresh(secret = token) {
    setError(''); setLoading(true);
    try { const data = await api.adminSubmissions(secret); setItems(data); sessionStorage.setItem('vidyapath_admin_token', secret); }
    catch (e) { setError(e instanceof Error ? e.message : 'Could not load submissions.'); }
    finally { setLoading(false); }
  }
  async function review(id: string, action: 'approve' | 'reject') {
    try { await api.reviewSubmission(id, action, token); await refresh(); }
    catch (e) { setError(e instanceof Error ? e.message : 'Review action failed.'); }
  }
  const field = 'min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-900';
  return <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
    <h1 className="font-display text-2xl font-bold text-indigo-950 dark:text-white">Opportunity review</h1>
    <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">Sign in with the backend admin token to review private and imported listings.</p>
    <form onSubmit={(e) => { e.preventDefault(); void refresh(); }} className="mt-5 flex gap-2"><input aria-label="Admin token" type="password" required value={token} onChange={(e) => setToken(e.target.value)} placeholder="Admin API token" className={field} /><button className="rounded-lg bg-indigo-950 px-4 py-2 text-sm font-semibold text-white">Load queue</button></form>
    {error && <p role="alert" className="mt-4 rounded-lg bg-rose-50 p-3 text-sm text-rose-800">{error}</p>}
    {loading && <p className="mt-4 text-sm">Loading review queue…</p>}
    <div className="mt-5 grid gap-4">{items.map((item) => <article key={item.id} className="rounded-xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
      <div className="flex flex-wrap items-start justify-between gap-3"><div><h2 className="font-semibold">{item.name}</h2><p className="text-sm text-slate-500">{item.providerName} · {item.opportunityType} · {item.deadline}</p></div><span className="rounded bg-amber-100 px-2 py-1 text-xs font-semibold text-amber-900">Pending review</span></div>
      <p className="mt-2 text-sm">{item.description}</p><p className="mt-2 break-all text-xs">Source: <a className="text-teal-700 underline" href={item.sourceUrl} target="_blank" rel="noreferrer">{item.sourceUrl}</a></p><a className="mt-1 inline-block break-all text-xs text-teal-700 underline" href={item.officialUrl} target="_blank" rel="noreferrer">Application link</a>
      <div className="mt-4 flex gap-2"><button onClick={() => void review(item.id, 'approve')} className="rounded-lg bg-teal-700 px-3 py-2 text-xs font-semibold text-white">Approve & publish</button><button onClick={() => void review(item.id, 'reject')} className="rounded-lg border border-slate-300 px-3 py-2 text-xs font-semibold">Reject</button></div>
    </article>)}</div>
    {!loading && !items.length && !error && <p className="mt-5 text-sm text-slate-500">No pending submissions.</p>}
  </div>;
}
