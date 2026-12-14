import type { Opportunity } from '../types';

const API_URL = (import.meta.env.VITE_API_URL ?? '').replace(/\/$/, '');

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...options?.headers },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(body.error ?? `Request failed (${response.status})`);
  return body as T;
}

export const api = {
  opportunities: () => request<Opportunity[]>('/opportunities'),
  submitOpportunity: (payload: Record<string, unknown>) =>
    request<{ id: string; message: string }>('/submissions', {
      method: 'POST', body: JSON.stringify(payload),
    }),
  adminSubmissions: (token: string) => request<Opportunity[]>('/admin/submissions', {
    headers: { Authorization: `Bearer ${token}` },
  }),
  reviewSubmission: (id: string, action: 'approve' | 'reject', token: string) =>
    request<{ message: string }>(`/admin/submissions/${encodeURIComponent(id)}`, {
      method: 'PATCH', headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify({ action }),
    }),
};
