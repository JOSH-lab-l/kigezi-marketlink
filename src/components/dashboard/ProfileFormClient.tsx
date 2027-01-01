'use client';

import { useState } from 'react';
import type { Profile } from '@/types/database';

interface ProfileFormClientProps {
  profile: Profile | null;
  supabaseConfigured: boolean;
}

export function ProfileFormClient({ profile, supabaseConfigured }: ProfileFormClientProps) {
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [district, setDistrict] = useState(profile?.district || 'Kabale');
  const [town, setTown] = useState(profile?.town || '');
  const [locale, setLocale] = useState<'en' | 'nyn'>(profile?.preferred_locale || 'en');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    setBusy(true);
    try {
      const res = await fetch('/api/v1/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          full_name: fullName,
          phone,
          district,
          town,
          preferred_locale: locale,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || 'Could not update profile.' });
      } else {
        setFeedback({ type: 'ok', text: 'Profile saved.' });
      }
    } catch {
      setFeedback({ type: 'err', text: 'Network error. Please try again.' });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-line bg-white p-6">
      <h1 className="font-display text-2xl font-bold text-ink">Profile &amp; Settings</h1>
      {!supabaseConfigured && (
        <div className="rounded-lg border border-gold/50 bg-cream p-3 text-xs text-ink">
          Connect Supabase environment variables to edit and save your account profile.
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          Full name
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Phone number
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+256 7XX XXX XXX"
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-medium text-muted">
          District
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            required
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Town / Trading centre
          <input
            type="text"
            value={town}
            onChange={(e) => setTown(e.target.value)}
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          Language
          <select
            value={locale}
            onChange={(e) => setLocale(e.target.value as 'en' | 'nyn')}
            className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          >
            <option value="en">English (Active)</option>
            <option value="nyn">Runyankore-Rukiga (Planned)</option>
          </select>
        </label>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="h-10 rounded-lg bg-raspberry px-5 text-sm font-semibold text-white hover:bg-ink disabled:opacity-60"
      >
        {busy ? 'Saving…' : 'Save changes'}
      </button>

      {feedback && (
        <p className={feedback.type === 'ok' ? 'text-sm font-medium text-raspberry' : 'text-sm font-medium text-red-700'}>
          {feedback.text}
        </p>
      )}
    </form>
  );
}
