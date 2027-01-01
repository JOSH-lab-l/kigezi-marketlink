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
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('meta.aboutTitle'),
    description: t('meta.aboutDescription'),
  };
}

export default async function AboutPage() {
  const { t } = await getServerI18n();
  const supaReady = isSupabaseConfigured();
  const supaAdminReady = isSupabaseAdminConfigured();
  const geminiReady = isGeminiConfigured();

  const districts = [
    t('districts.Kabale'),
    t('districts.Rubanda'),
    t('districts.Rukiga'),
    t('districts.Kisoro'),
    t('districts.Kanungu'),
    t('districts.Rukungiri'),
  ];

  return (
    <div>
      {/* Full-bleed Durable-inspired opening */}
      <section className="relative overflow-hidden bg-ink text-ivory">
        <div className="absolute inset-0">
          <SafeImage
            src="/images/hero-kigezi-highlands.jpg"
            alt={t('extraLabels.aboutHeroAlt')}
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
              {t('about.eyebrow')}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.4rem,4.5vw,4.25rem)] font-medium leading-[1.06] tracking-[-0.035em] text-ivory">
              {t('about.heroTitle')}
            </h1>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/85 sm:text-base">
              {t('about.heroDesc')}
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/marketplace"
                className={buttonClasses({ variant: 'gold', size: 'md' })}
              >
                {t('about.ctaMarketplace')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <Link
                href="/contact"
                className={buttonClasses({ variant: 'inverse', size: 'md' })}
              >
                {t('about.ctaContact')}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-20 px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <section className="grid items-center gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-6 space-y-5">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
              {t('about.whyKicker')}
            </p>
            <h2 className="font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
              {t('about.whyTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
              {t('about.whyBody1')}
            </p>
            <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
              {t('about.whyBody2')}
            </p>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-6">
            <div className="grid grid-cols-12 gap-3">
              <div className="col-span-7 aspect-[4/3] overflow-hidden bg-stone">
                <SafeImage
                  src="/images/produce-mixed-harvest.jpg"
                  alt={t('extraLabels.aboutHarvestAlt')}
                />
              </div>
              <div className="col-span-5 aspect-[4/3] sm:aspect-auto sm:h-full overflow-hidden bg-stone">
                <SafeImage
                  src="/images/business-local-market.jpg"
                  alt={t('extraLabels.aboutDepotAlt')}
                />
              </div>
            </div>
          </Reveal>
        </section>

        <section className="border-t border-line pt-16">
          <Reveal className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
              {t('about.platformKicker')}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
              {t('about.platformTitle')}
            </h2>
          </Reveal>

          <div className="mt-10 grid border-t border-line md:grid-cols-3">
            <Reveal className="py-8 md:pr-8 md:border-r md:border-line">
              <h3 className="font-display text-2xl font-medium text-raspberry">
                {t('about.card1Title')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {t('about.card1Desc')}
              </p>
            </Reveal>
            <Reveal delay={0.06} className="border-t border-line py-8 md:border-t-0 md:px-8 md:border-r md:border-line">
              <h3 className="font-display text-2xl font-medium text-raspberry">
                {t('about.card2Title')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {t('about.card2Desc')}
              </p>
            </Reveal>
            <Reveal delay={0.12} className="border-t border-line py-8 md:border-t-0 md:pl-8">
              <h3 className="font-display text-2xl font-medium text-raspberry">
                {t('about.card3Title')}
              </h3>
              <p className="mt-3 text-sm leading-relaxed text-muted">
                {t('about.card3Desc')}
              </p>
            </Reveal>
          </div>
        </section>

        <section className="grid gap-10 bg-cream p-8 sm:p-12 lg:grid-cols-12 lg:items-center">
          <Reveal className="lg:col-span-7 space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
              {t('about.visionKicker')}
            </p>
            <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink sm:text-4xl">
              {t('about.visionTitle')}
            </h2>
            <p className="text-sm leading-relaxed text-muted sm:text-[15px]">
              {t('about.visionBody')}
            </p>
            <ul className="grid gap-2.5 pt-2 text-sm text-ink sm:grid-cols-2">
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>{t('about.check1')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>{t('about.check2')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>{t('about.check3')}</span>
              </li>
              <li className="flex items-center gap-2">
                <Check className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                <span>{t('about.check4')}</span>
              </li>
            </ul>
          </Reveal>
          <Reveal delay={0.08} className="lg:col-span-5">
            <div className="border border-line bg-ivory p-7">
              <p className="font-display text-base font-semibold text-ink">
                {t('about.coverageTitle')}
              </p>
              <ul className="mt-4 divide-y divide-line text-sm">
                {districts.map((district) => (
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
            {t('about.setupTitle')}
          </h2>
          <p className="max-w-2xl text-sm text-muted">
            {t('about.setupDesc')}
          </p>
          <dl className="divide-y divide-line text-sm">
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink">{t('about.supaLabel')}</dt>
              <dd className={supaReady ? 'font-semibold text-raspberry' : 'text-muted'}>
                {supaReady ? t('about.configured') : t('about.awaitingSupa')}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink">{t('about.supaAdminLabel')}</dt>
              <dd className={supaAdminReady ? 'font-semibold text-raspberry' : 'text-muted'}>
                {supaAdminReady ? t('about.configured') : t('about.awaitingAdmin')}
              </dd>
            </div>
            <div className="flex items-center justify-between gap-4 py-3">
              <dt className="text-ink">{t('about.geminiLabel')}</dt>
              <dd className={geminiReady ? 'font-semibold text-raspberry' : 'text-muted'}>
                {geminiReady ? t('about.configured') : t('about.awaitingGemini')}
              </dd>
            </div>
          </dl>
          <p className="text-xs text-muted">
            {t('about.docsNotePrefix')}{' '}
            <code className="bg-ivory px-1.5 py-0.5 font-mono text-raspberry">README.md</code>{' '}
            {t('about.docsNoteAnd')}{' '}
            <code className="bg-ivory px-1.5 py-0.5 font-mono text-raspberry">
              supabase/migrations/
            </code>
            .
          </p>
        </section>

        <Reveal>
          <div className="bg-ink bg-editorial-mesh px-8 py-14 text-center text-ivory sm:px-14">
            <h2 className="mx-auto max-w-xl font-display text-3xl font-medium tracking-[-0.03em] sm:text-4xl">
              {t('about.ctaBannerTitle')}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-sm text-ivory/85">
              {t('about.ctaBannerDesc')}
            </p>
            <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
              <Link
                href="/auth/register"
                className={buttonClasses({ variant: 'gold', size: 'lg' })}
              >
                {t('about.ctaCreateAccount')}
              </Link>
              <Link
                href="/contact"
                className={buttonClasses({ variant: 'inverse', size: 'lg' })}
              >
                {t('about.ctaContact')}
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
