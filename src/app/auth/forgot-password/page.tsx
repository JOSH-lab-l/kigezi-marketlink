'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { useLanguage } from '@/i18n/useLanguage';
import { localizeAuthError } from '@/i18n/translate';

export default function ForgotPasswordPage() {
  const { locale, t } = useLanguage();
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  useEffect(() => {
    document.title = `${t('meta.forgotPasswordTitle')} | Kigezi MarketLink`;
  }, [t]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFeedback({ type: 'err', text: t('auth.forgotNotConfigured') });
      return;
    }

    setBusy(true);
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${origin}/auth/callback?next=/dashboard/profile`,
      });
      if (error) {
        setFeedback({ type: 'err', text: localizeAuthError(locale, error.message) });
      } else {
        setFeedback({
          type: 'ok',
          text: t('auth.forgotSuccess'),
        });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">{t('auth.forgotTitle')}</h1>
        <p className="mt-1.5 text-sm text-muted">
          {t('auth.forgotSubtitle')}
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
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
          <button
            type="submit"
            disabled={busy}
            className="h-11 w-full rounded-lg bg-raspberry text-sm font-semibold text-white hover:bg-ink disabled:opacity-60"
          >
            {busy ? t('auth.sending') : t('auth.sendResetLink')}
          </button>
          {feedback && (
            <p className={feedback.type === 'ok' ? 'text-xs font-medium text-raspberry' : 'text-xs font-medium text-red-700'}>
              {feedback.text}
            </p>
          )}
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          <Link href="/auth/login" className="text-raspberry hover:underline underline-offset-4">
            {t('common.backToSignIn')}
          </Link>
        </p>
      </div>
    </div>
  );
}
