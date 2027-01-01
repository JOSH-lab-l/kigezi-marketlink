import type { Metadata } from 'next';
import Link from 'next/link';
import {
  isGeminiConfigured,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/config';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Kigezi MarketLink',
  description:
    'Learn how Kigezi MarketLink connects farmers, suppliers, businesses, and customers across Kabale District and the greater Kigezi region.',
};

export default function AboutPage() {
  const supaReady = isSupabaseConfigured();
  const supaAdminReady = isSupabaseAdminConfigured();
  const geminiReady = isGeminiConfigured();

  return (
    <div className="mx-auto max-w-4xl space-y-12 px-4 py-12 sm:px-6 lg:px-8">
      <div className="space-y-4">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          About Kigezi MarketLink
        </h1>
        <p className="text-base leading-relaxed text-muted">
          Kigezi MarketLink is a digital agricultural and business marketplace built for Kabale District and the greater Kigezi region of Uganda—including Rubanda, Rukiga, Kisoro, Kanungu, and Rukungiri.
        </p>
        <p className="text-sm leading-relaxed text-muted">
          Our mission is connecting Kigezi businesses to customers through AI, making fresh produce discovery, wholesale orders, and local business visibility faster and more transparent for everyone.
        </p>
      </div>

      <section className="grid gap-6 border-t border-line pt-8 sm:grid-cols-2">
        <div>
          <h2 className="font-display text-xl font-semibold text-forest">For farmers &amp; suppliers</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Publish approved listings with clear UGX pricing, stock quantities, and district locations. Manage incoming purchase requests and enquiries from one seller workspace.
          </p>
        </div>
        <div>
          <h2 className="font-display text-xl font-semibold text-forest">For buyers &amp; hospitality</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Search verified supply categories from Irish potatoes to raw honey, compare suppliers, save favourites, and ask Kigezi AI grounded questions before contacting sellers.
          </p>
        </div>
      </section>

      <section id="setup" className="space-y-4 rounded-xl border border-line bg-cream/50 p-6">
        <h2 className="font-display text-xl font-semibold text-ink">
          Environment Configuration Status
        </h2>
        <p className="text-sm text-muted">
          Honest connection summary for this deployment. External services remain inactive until their environment variables are supplied.
        </p>
        <dl className="divide-y divide-line text-sm">
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink">Supabase PostgreSQL &amp; Auth</dt>
            <dd className={supaReady ? 'font-semibold text-forest' : 'text-muted'}>
              {supaReady ? 'Configured' : 'Awaiting NEXT_PUBLIC_SUPABASE_URL & ANON_KEY'}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink">Supabase Admin Key</dt>
            <dd className={supaAdminReady ? 'font-semibold text-forest' : 'text-muted'}>
              {supaAdminReady ? 'Configured' : 'Awaiting SUPABASE_SERVICE_ROLE_KEY'}
            </dd>
          </div>
          <div className="flex items-center justify-between py-2.5">
            <dt className="text-ink">Google Gemini (Kigezi AI)</dt>
            <dd className={geminiReady ? 'font-semibold text-forest' : 'text-muted'}>
              {geminiReady ? 'Configured' : 'Awaiting GEMINI_API_KEY'}
            </dd>
          </div>
        </dl>
        <p className="text-xs text-muted">
          Full Supabase migration, RLS, storage, and Vercel deployment instructions are included in{' '}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono text-forest">README.md</code> and{' '}
          <code className="rounded bg-white px-1.5 py-0.5 font-mono text-forest">supabase/migrations/</code>.
        </p>
      </section>

      <div>
        <Link
          href="/contact"
          className="inline-flex h-11 items-center justify-center rounded-lg bg-forest px-6 text-sm font-semibold text-white hover:bg-forest-deep"
        >
          Contact Our Team
        </Link>
      </div>
    </div>
  );
}
