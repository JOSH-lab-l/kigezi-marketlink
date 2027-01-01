'use client';

import { useState } from 'react';
import type { Profile } from '@/types/database';
import { useLanguage } from '@/i18n/useLanguage';

interface ProfileFormClientProps {
  profile: Profile | null;
  supabaseConfigured: boolean;
}

export function ProfileFormClient({ profile, supabaseConfigured }: ProfileFormClientProps) {
  const { locale: activeLocale, setLocale: setActiveLocale, t } = useLanguage();
  const [fullName, setFullName] = useState(profile?.full_name || '');
  const [phone, setPhone] = useState(profile?.phone || '');
  const [district, setDistrict] = useState(profile?.district || 'Kabale');
  const [town, setTown] = useState(profile?.town || '');
  const [selectedLocale, setSelectedLocale] = useState<'en' | 'nyn'>(
    profile?.preferred_locale || activeLocale || 'en'
  );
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
          preferred_locale: selectedLocale,
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setFeedback({ type: 'err', text: json.error || t('profile.failed') });
      } else {
        setActiveLocale(selectedLocale);
        setFeedback({ type: 'ok', text: t('profile.saved') });
      }
    } catch {
      setFeedback({ type: 'err', text: t('common.networkError') });
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-xl border border-line bg-white p-6">
      <h1 className="font-display text-2xl font-bold text-ink">{t('profile.title')}</h1>
      {!supabaseConfigured && (
        <div className="rounded-lg border border-gold/50 bg-cream p-3 text-xs text-ink">
          {t('profile.previewNote')}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-medium text-muted">
          {t('profile.fullName')}
          <input
            type="text"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            required
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          {t('profile.phone')}
          <input
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder={t('productDetail.phonePlaceholder')}
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <label className="space-y-1 text-xs font-medium text-muted">
          {t('profile.district')}
          <input
            type="text"
            value={district}
            onChange={(e) => setDistrict(e.target.value)}
            required
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          {t('profile.town')}
          <input
            type="text"
            value={town}
            onChange={(e) => setTown(e.target.value)}
            className="h-10 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          />
        </label>
        <label className="space-y-1 text-xs font-medium text-muted">
          {t('profile.language')}
          <select
            value={selectedLocale}
            onChange={(e) => setSelectedLocale(e.target.value as 'en' | 'nyn')}
            className="h-10 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
          >
            <option value="en">{t('language.english')}</option>
            <option value="nyn">{t('language.runyankoreRukiga')}</option>
          </select>
        </label>
      </div>

      <button
        type="submit"
        disabled={busy}
        className="h-10 rounded-lg bg-raspberry px-5 text-sm font-semibold text-white hover:bg-ink disabled:opacity-60 cursor-pointer"
      >
        {busy ? t('profile.saving') : t('profile.saveChanges')}
      </button>

      {feedback && (
        <p className={feedback.type === 'ok' ? 'text-sm font-medium text-raspberry' : 'text-sm font-medium text-red-700'}>
          {feedback.text}
        </p>
      )}
    </form>
  );
}
