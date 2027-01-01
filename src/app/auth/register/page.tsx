'use client';

import Link from 'next/link';
import { useState } from 'react';
import { createSupabaseBrowserClient } from '@/lib/supabase/client';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { BrandLogo } from '@/components/layout/BrandLogo';

export default function RegisterPage() {
  const configured = isSupabaseConfigured();
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [intendedRole, setIntendedRole] = useState<'customer' | 'seller' | 'business_owner' | 'advertiser'>('customer');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    const supabase = createSupabaseBrowserClient();
    if (!supabase) {
      setError('Supabase Auth is not configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY to register accounts.');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters long.');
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
        setError(authError.message);
        return;
      }
      setSuccess('Account created. Check your email to verify your address before signing in.');
      setPassword('');
    } catch {
      setError('Unable to reach authentication service. Please try again.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-14">
      <div className="rounded-xl border border-line bg-white p-6 sm:p-8">
        <div className="mb-5 flex justify-center">
          <Link href="/" aria-label="Kigezi MarketLink Home">
            <BrandLogo tone="dark" size="auth" priority />
          </Link>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink text-center">Create your account</h1>
        <p className="mt-1.5 text-center text-sm text-muted">
          Join Kigezi MarketLink as a buyer, farmer/seller, business owner, or advertiser. Administrator accounts are provisioned securely outside public signup.
        </p>

        {!configured && (
          <div className="mt-4 rounded-lg border border-gold/50 bg-cream p-3 text-xs text-ink">
            Supabase environment variables are not configured in this preview. Registration activates once connected.
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <label className="block space-y-1 text-xs font-medium text-muted">
            Full name
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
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
          <label className="block space-y-1 text-xs font-medium text-muted">
            Phone number (Uganda)
            <input
              type="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              required
              placeholder="+256 7XX XXX XXX"
              className="h-11 w-full rounded-lg border border-line px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            />
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted">
            Primary account role
            <select
              value={intendedRole}
              onChange={(e) => setIntendedRole(e.target.value as typeof intendedRole)}
              className="h-11 w-full rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-raspberry focus:outline-none"
            >
              <option value="customer">Customer / Buyer</option>
              <option value="seller">Farmer / Produce Seller</option>
              <option value="business_owner">Local Business Owner</option>
              <option value="advertiser">Advertiser</option>
            </select>
          </label>
          <label className="block space-y-1 text-xs font-medium text-muted">
            Password (8+ characters)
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
            {busy ? 'Creating account…' : 'Register'}
          </button>
        </form>

        <p className="mt-5 text-center text-xs text-muted">
          Already have an account?{' '}
          <Link href="/auth/login" className="font-semibold text-raspberry hover:underline underline-offset-4">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
