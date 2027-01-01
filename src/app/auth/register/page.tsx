'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { useLanguage } from '@/i18n/useLanguage';
import { localizeAuthError } from '@/i18n/translate';

export default function RegisterPage() {
  const { locale, t } = useLanguage();
  const configured = isSupabaseConfigured();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [intendedRole, setIntendedRole] = useState<'customer' | 'seller' | 'business_owner' | 'advertiser'>('customer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  useEffect(() => {
    document.title = `${t('meta.registerTitle')} | Kigezi MarketLink`;
  }, [t]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError(t('auth.registerSupabaseMissing'));
      return;
    }

    if (password.length < 8) {
      setError(t('auth.passwordMinError'));
      return;
    }

    setBusy(true);
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const { error: authError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: `${origin}/auth/callback`,
          data: {
            full_name: fullName.trim(),
            phone: phone.trim(),
            intended_role: intendedRole,
          },
        },
      });
      if (authError) {
        setError(localizeAuthError(locale, authError.message));
        return;
      }
      setSuccess(t('auth.registerSuccess'));
      setPassword('');
    } catch {
      setError(t('auth.authServiceError'));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <div className="mb-5 flex justify-center">
          <Link href="/" aria-label={t('common.brandName')}>
            <BrandLogo tone="dark" size="auth" priority alt={t('extraLabels.brandLogoAlt')} />
          </Link>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink text-center">
          {t('auth.registerTitle')}
        </h1>
        <p className="mt-1.5 text-center text-sm text-muted">
          {t('auth.registerSubtitle')}
        </p>

        {!configured && (
          <div className="mt-4 rounded-lg border border-gold/50 bg-cream p-3 text-xs text-ink">
            {t('auth.registerNotConfigured')}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1 text-xs font-medium text-muted">
            {t('auth.fullNameLabel')}
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted">
            {t('auth.emailLabel')}
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted">
            {t('auth.phoneUgLabel')}
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder={t('productDetail.phonePlaceholder')}
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted">
            {t('auth.primaryRoleLabel')}
            <select
              value={intendedRole}
              onChange={(e) => setIntendedRole(e.target.value as typeof intendedRole)}
              className="h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            >
              <option value="customer">{t('accountRoles.customer')}</option>
              <option value="seller">{t('accountRoles.seller')}</option>
              <option value="business_owner">{t('accountRoles.business_owner')}</option>
              <option value="advertiser">{t('accountRoles.advertiser')}</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted">
            {t('auth.passwordHintLabel')}
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={8}
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>

          {error && <p className="text-xs font-medium text-red-700">{error}</p>}
          {success && <p className="text-xs font-medium text-raspberry">{success}</p>}

          <button
            type="submit"
            disabled={busy}
            className="h-11 w-full rounded-lg bg-raspberry text-sm font-semibold text-white transition-colors hover:bg-ink disabled:opacity-60"
          >
            {busy ? t('auth.creatingAccount') : t('auth.registerButton')}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          {t('auth.alreadyHaveAccount')}{' '}
          <Link href="/auth/login" className="font-semibold text-raspberry hover:underline underline-offset-4">
            {t('nav.signIn')}
          </Link>
        </p>
      </div>
    </div>
  );
}
