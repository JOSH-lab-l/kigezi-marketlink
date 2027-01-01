import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import { getBusinesses, getLocations } from '@/lib/services/marketplace';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { BusinessExplorer } from '@/components/businesses/BusinessExplorer';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('meta.businessesTitle'),
    description: t('meta.businessesDescription'),
  };
}

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, { t }] = await Promise.all([searchParams, getServerI18n()]);
  const search = typeof sp.search === 'string' ? sp.search : '';
  const category = typeof sp.category === 'string' ? sp.category : 'all';
  const district = typeof sp.district === 'string' ? sp.district : 'all';

  const [{ items, source }, { items: locations }] = await Promise.all([
    getBusinesses({ search, category, district }),
    getLocations(),
  ]);

  const directorySteps = [
    {
      number: '01',
      title: t('businesses.step1Title'),
      body: t('businesses.step1Body'),
    },
    {
      number: '02',
      title: t('businesses.step2Title'),
      body: t('businesses.step2Body'),
    },
    {
      number: '03',
      title: t('businesses.step3Title'),
      body: t('businesses.step3Body'),
    },
    {
      number: '04',
      title: t('businesses.step4Title'),
      body: t('businesses.step4Body'),
    },
  ];

  return (
    <div>
      <DemoBanner source={source} />

      {/* 1. .x-directory-hero */}
      <section className="relative flex min-h-[460px] items-end overflow-hidden bg-ink text-ivory lg:min-h-[560px]">
        <div className="absolute inset-0">
          <SafeImage
            src="/images/business-local-market.jpg"
            alt={t('extraLabels.businessesHeroAlt')}
            priority
            className="h-full w-full object-cover object-[center_45%]"
          />
        </div>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/52 to-black/20"
        />
        <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-24 pb-12 sm:px-6 lg:px-8 lg:pb-14">
          <div className="grid items-end gap-8 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
                {t('businesses.eyebrow')}
              </p>
              <h1 className="mt-3 font-display text-[clamp(2.4rem,4.6vw,4.15rem)] font-medium leading-[1.06] tracking-[-0.035em] text-ivory">
                {t('businesses.heroTitle')}
              </h1>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/85 sm:text-base">
                {t('businesses.heroDesc')}
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4 lg:col-span-4 lg:justify-end">
              <Link
                href="/dashboard/business"
                className={buttonClasses({ variant: 'gold', size: 'lg' })}
              >
                {t('businesses.registerBusiness')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#directory-listings"
                className="editorial-link text-sm font-semibold text-ivory hover:text-gold"
              >
                {t('businesses.exploreDirectory')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ivory/35 pt-4 text-xs text-ivory/80">
            <span className="font-mono tabular-nums">
              {t(
                items.length === 1
                  ? 'businesses.profileCount'
                  : 'businesses.profileCountPlural',
                { count: items.length }
              )}
            </span>
            <span aria-hidden="true" className="text-ivory/40">·</span>
            <span>{t('businesses.nineCategories')}</span>
            <span aria-hidden="true" className="text-ivory/40">·</span>
            <span>{t('businesses.coverageLabel')}</span>
          </div>
        </div>
      </section>

      {/* 2. .x-directory-intro: 0.8fr / 1.2fr editorial intro */}
      <section className="bg-ivory py-16 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('businesses.introKicker')}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.75rem,3vw,2.65rem)] font-medium leading-[1.1] tracking-[-0.03em] text-ink">
                {t('businesses.introTitle')}
              </h2>
            </Reveal>
            <Reveal delay={0.08} className="space-y-5">
              <p className="max-w-2xl text-[15px] leading-relaxed text-muted sm:text-base">
                {t('businesses.introBody')}
              </p>
              <div className="flex flex-wrap gap-6 border-t border-line pt-4 text-sm font-semibold text-raspberry">
                <Link
                  href="/businesses?category=agricultural_supplier#directory-listings"
                  className="editorial-link"
                >
                  {t('businesses.chipSuppliers')}
                </Link>
                <Link
                  href="/businesses?category=hotel#directory-listings"
                  className="editorial-link"
                >
                  {t('businesses.chipFoodStays')}
                </Link>
                <Link
                  href="/businesses?category=tour_operator#directory-listings"
                  className="editorial-link"
                >
                  {t('businesses.chipTourism')}
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. Live Business Explorer in Durable tint band */}
      <section id="directory-listings" className="scroll-mt-20 border-y border-line bg-cream py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="mb-8">
            <p className="font-mono text-xs font-medium text-raspberry">
              {t('businesses.browseKicker')}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
              {t('businesses.browseTitle')}
            </h2>
          </Reveal>
          <BusinessExplorer
            businesses={items}
            locations={locations}
            source={source}
            initialFilters={{ search, category, district }}
          />
        </div>
      </section>

      {/* 4. .x-directory-pair: 2-column sharp tiles */}
      <section className="bg-ivory py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-xl">
            <p className="font-mono text-xs font-medium text-raspberry">
              {t('businesses.pairKicker')}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
              {t('businesses.pairTitle')}
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <Reveal className="flex flex-col justify-between bg-stone p-8 sm:p-10">
              <div>
                <p className="font-mono text-xs text-muted">{t('businesses.forCustomers')}</p>
                <h3 className="mt-2 font-display text-2xl font-medium text-ink">
                  {t('businesses.forCustomersTitle')}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                  {t('businesses.forCustomersDesc')}
                </p>
              </div>
              <Link href="/ask-kigezi" className="editorial-link self-start mt-7 text-sm font-semibold text-raspberry">
                {t('businesses.askAboutBusiness')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>

            <Reveal delay={0.08} className="flex flex-col justify-between bg-ink p-8 text-ivory sm:p-10">
              <div>
                <p className="font-mono text-xs text-gold">{t('businesses.forBusinesses')}</p>
                <h3 className="mt-2 font-display text-2xl font-medium text-ivory">
                  {t('businesses.forBusinessesTitle')}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-ivory/80">
                  {t('businesses.forBusinessesDesc')}
                </p>
              </div>
              <Link href="/dashboard/business" className="editorial-link self-start mt-7 text-sm font-semibold text-ivory hover:text-gold">
                {t('businesses.registerYourBusiness')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>

          {/* 5. .x-directory-how numbered hairline steps */}
          <div className="mt-20 grid items-start gap-12 border-t border-line pt-16 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('businesses.howKicker')}
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.85rem,3vw,2.65rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('businesses.howTitle')}
              </h2>
            </Reveal>
            <Reveal delay={0.08} className="border-t border-line">
              {directorySteps.map((step) => (
                <article
                  key={step.number}
                  className="grid grid-cols-[44px_1fr] gap-4 border-b border-line py-5"
                >
                  <span className="font-mono text-sm font-semibold text-raspberry tabular-nums">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-ink">{step.title}</h3>
                    <p className="mt-1 text-sm leading-relaxed text-muted">{step.body}</p>
                  </div>
                </article>
              ))}
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
