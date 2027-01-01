'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { BrandLogo } from '@/components/layout/BrandLogo';

export default function LoginPage() {
  const router = useRouter();
  const configured = isSupabaseConfigured();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase Auth is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to sign in.');
      return;
    }

    setBusy(true);
    try {
      const { error: authError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });
      if (authError) {
        setError(authError.message);
        return;
      }
      router.push('/dashboard');
      router.refresh();
    } catch {
      setError('Unable to reach authentication service. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-16">
      <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <div className="mb-5 flex justify-center">
          <Link href="/" aria-label="Kigezi MarketLink Home">
            <BrandLogo tone="dark" size="auth" priority />
          </Link>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink text-center">Sign in to Kigezi MarketLink</h1>
        <p className="mt-1.5 text-center text-sm text-muted">
          Access your buyer orders, seller listings, or business profile.
        </p>

        {!configured && (
          <div className="mt-4 rounded-lg border border-gold/50 bg-cream p-3 text-xs text-ink">
            Supabase environment variables are not configured in this preview. Live login activates once connected.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1 text-xs font-medium text-muted">
            Email address
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              autoComplete="email"
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted">
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              autoComplete="current-password"
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>

          {error && <p className="text-xs font-medium text-red-700">{error}</p>}

          <button
            type="submit"
            disabled={busy}
            className="h-11 w-full rounded-lg bg-raspberry text-sm font-semibold text-white transition-colors hover:bg-ink disabled:opacity-60"
          >
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="mt-5 flex items-center justify-between text-xs text-muted">
          <Link href="/auth/forgot-password" className="hover:text-raspberry underline underline-offset-4">
            Forgot password?
          </Link>
          <Link href="/auth/register" className="font-semibold text-raspberry hover:underline underline-offset-4">
            Create account
          </Link>
        </div>
      </div>
    </div>
  );
}
