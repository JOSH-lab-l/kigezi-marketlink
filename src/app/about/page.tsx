import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight, Check, MapPin } from 'lucide-react';
import {
  isGeminiConfigured,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/config';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'About Kigezi MarketLink',
  description:
    'Learn how Kigezi MarketLink connects farmers, suppliers, businesses, and customers across Kabale District and the greater Kigezi region.',
};

const DISTRICTS = [
  'Kabale District',
  'Rubanda District',
  'Rukiga District',
  'Kisoro District',
  'Kanungu District',
  'Rukungiri District',
];

export default function AboutPage() {
  const supaReady = isSupabaseConfigured();
  const supaAdminReady = isSupabaseAdminConfigured();
  const geminiReady = isGeminiConfigured();

  return (
    <div>
      {/* Full-bleed Durable-inspired opening */}
      <section className="relative overflow-hidden bg-ink text-ivory">
        <div className="absolute inset-0">
          <SafeImage
            src="/images/hero-kigezi-highlands.jpg"
            alt="Terraced agricultural hillsides of Kabale in the Kigezi highlands of Uganda"
            priority
            className="h-full w-full object-cover object-center"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-black/92 via-black/75 to-black/35"
        />
        <div className="relative z-10 mx-auto max-w-[1440px] px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
          <div className="max-w-3xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
              About · Kabale District, Uganda
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,4.5vw,4.25rem)] font-medium leading-[1.06] tracking-[-0.035em] text-ivory">
              Every listing begins with real work in Kigezi
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/85 sm:text-base">
              Kigezi MarketLink is a digital agricultural and business marketplace connecting Kigezi businesses to customers through AI, starting in Kabale District and growing across the greater Kigezi region.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/marketplace"
                className={buttonClasses({ variant: 'gold', size: 'md' })}
              >
                Explore marketplace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={buttonClasses({ variant: 'inverse', size: 'md' })}
              >
                Contact our team
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-20 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
              Why We Exist
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
              Making local trade clearer and easier to reach
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
              Across the Kigezi highlands, productive farmers harvest Irish potatoes, climbing beans, tomatoes, cabbages, avocados, matooke, raw honey, and Arabica coffee. Yet finding dependable buyers outside immediate market days often remains fragmented and word-of-mouth.
            </p>
            <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
              At the same time, restaurants, hotels, schools, wholesalers, and households spend unnecessary time searching for verified local suppliers and checking current Ugandan Shilling (UGX) prices. Kigezi MarketLink brings those conversations into one organized, moderated digital marketplace.
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-7 aspect-[4/3] overflow-hidden bg-stone">
                <SafeImage
                  src="/images/produce-mixed-harvest.jpg"
                  alt="Fresh produce harvest from Kabale and Kigezi"
                />
              </div>
              <div className="col-span-5 aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden bg-stone">
                <SafeImage
                  src="/images/business-local-market.jpg"
                  alt="Local agricultural supplier depot in Kabale"
                />
              </div>
            </div>
          </Reveal>
        </section>

        <section className="border-t border-line pt-16">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
              Our Platform
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
              Connecting every part of the local economy
            </h2>
          </Reveal>

          <div className="mt-10 grid border-t border-line md:grid-cols-3">
            <Reveal className="py-8 md:pr-8 md:border-r md:border-line">
              <h3 className="font-display text-2xl font-medium text-raspberry">
                Farmers &amp; Suppliers
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Publish harvests with transparent UGX pricing, unit sizes, stock quantities, and Kigezi locations. Review incoming purchase requests and enquiries in one seller workspace.
              </p>
            </Reveal>
            <Reveal delay={0.06} className="border-t border-line py-8 md:border-t-0 md:px-8 md:border-r md:border-line">
              <h3 className="font-display text-2xl font-medium text-raspberry">
                Buyers &amp; Hospitality
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Browse categories from Irish potatoes to raw honey, compare suppliers across districts, save favourites, and ask Kigezi AI grounded questions using live marketplace records.
              </p>
            </Reveal>
            <Reveal delay={0.12} className="border-t border-line py-8 md:border-t-0 md:pl-8">
              <h3 className="font-display text-2xl font-medium text-raspberry">
                Local Enterprises
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                Shops, restaurants, hotels, guest houses, tour operators, transport teams, and agro-input dealers can maintain public profiles and apply for affordable monthly advertising.
              </p>
            </Reveal>
          </div>
        </section>

        <section className="grid gap-10 bg-cream p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
              Regional Vision
            </p>
            <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink sm:text-4xl">
              Rooted in Kigezi, ready to grow across Uganda
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
              We are starting with deep local relevance in Kabale District and neighboring Kigezi districts before expanding further. Our architecture uses Ugandan Shillings (UGX) natively and is prepared for future Runyankore-Rukiga language support alongside English.
            </p>
            <ul className="grid gap-2.5 pt-2 text-sm text-ink sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>Human moderation before listings go public</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>Grounded AI that never invents prices or sellers</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>Runyankore-Rukiga language architecture ready</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>Atomic stock checks on purchase requests</span>
              </li>
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="border border-line bg-ivory p-7">
              <p className="font-display text-base font-semibold text-ink">
                Initial coverage area
              </p>
              <ul className="mt-4 divide-y divide-line text-sm">
                {DISTRICTS.map((district) => (
                  <li key={district} className="flex items-center gap-2.5 py-2.5 text-ink">
                    <MapPin className="h-3.5 w-3.5 text-raspberry shrink-0" aria-hidden="true" />
                    <span>{district}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        </section>

        <section
          id="setup"
          className="scroll-mt-24 space-y-4 border border-line bg-stone/60 p-7 sm:p-9"
        >
          <h2 className="font-display text-xl font-semibold text-ink">
            Environment Configuration Status
          </h2>
          <p className="max-w-2xl text-sm text-muted">
            Honest connection summary for this deployment. External integrations remain inactive until their required environment variables are supplied.
          </p>
          <dl className="divide-y divide-line text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink">Supabase PostgreSQL &amp; Auth</dt>
              <dd className={supaReady ? 'font-semibold text-raspberry' : 'text-muted'}>
                {supaReady ? 'Configured' : 'Awaiting NEXT_PUBLIC_SUPABASE_URL & ANON_KEY'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink">Supabase Admin Key</dt>
              <dd className={supaAdminReady ? 'font-semibold text-raspberry' : 'text-muted'}>
                {supaAdminReady ? 'Configured' : 'Awaiting SUPABASE_SERVICE_ROLE_KEY'}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink">Google Gemini (Kigezi AI)</dt>
              <dd className={geminiReady ? 'font-semibold text-raspberry' : 'text-muted'}>
                {geminiReady ? 'Configured' : 'Awaiting GEMINI_API_KEY'}
              </dd>
            </div>
          </dl>
          <p className="text-xs text-muted">
            Migration, RLS, storage, and deployment documentation lives in{' '}
            <code className="bg-ivory px-1.5 py-0.5 font-mono text-raspberry">README.md</code>{' '}
            and{' '}
            <code className="bg-ivory px-1.5 py-0.5 font-mono text-raspberry">
              supabase/migrations/
            </code>
            .
          </p>
        </section>

        <Reveal>
          <div className="bg-ink bg-editorial-mesh px-8 py-14 text-center text-ivory sm:px-14">
            <h2 className="mx-auto max-w-xl font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
              Join Kigezi&apos;s growing digital marketplace
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-ivory/85">
              Create an account to list produce, register your local enterprise, or get in touch with our Kabale team.
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/auth/register"
                className={buttonClasses({ variant: 'gold', size: 'lg' })}
              >
                Create account
              </Link>
              <Link
                href="/contact"
                className={buttonClasses({ variant: 'inverse', size: 'lg' })}
              >
                Contact our team
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
