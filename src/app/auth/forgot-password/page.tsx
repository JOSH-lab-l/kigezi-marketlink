'use client';

import Link from 'next/link';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [busy, setBusy] = useState(false);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setFeedback(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setFeedback({ type: 'err', text: 'Supabase Auth is not configured yet.' });
      return;
    }

    setBusy(true);
    try {
      const origin = typeof window !== 'undefined' ? window.location.origin : '';
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: `${origin}/auth/callback?next=/dashboard/profile`,
      });
      if (error) {
        setFeedback({ type: 'err', text: error.message });
      } else {
        setFeedback({
          type: 'ok',
          text: 'If an account exists for that email, a password reset link has been sent.',
        });
      }
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <h1 className="font-display text-2xl font-bold text-ink">Reset your password</h1>
        <p className="mt-1.5 text-sm text-muted">
          Enter your email address to receive a password reset link via Supabase Auth.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1 text-xs font-medium text-muted">
            Email address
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
            {busy ? 'Sending…' : 'Send reset link'}
          </button>
          {feedback && (
            <p className={feedback.type === 'ok' ? 'text-xs font-medium text-raspberry' : 'text-xs font-medium text-red-700'}>
              {feedback.text}
            </p>
          )}
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          <Link href="/auth/login" className="text-raspberry hover:underline underline-offset-4">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
