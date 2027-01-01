import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';
import {
  getCategories,
  getCategoryCounts,
  getLocations,
  getProducts,
} from '@/lib/services/marketplace';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { MarketplaceExplorer } from '@/components/marketplace/MarketplaceExplorer';
import { getServerI18n } from '@/i18n/server';
import { getProductCategoryDisplayName } from '@/i18n/translate';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('meta.marketplaceTitle'),
    description: t('meta.marketplaceDescription'),
  };
}

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [sp, { locale, t }] = await Promise.all([searchParams, getServerI18n()]);
  const search = typeof sp.search === 'string' ? sp.search : '';
  const category = typeof sp.category === 'string' ? sp.category : 'all';
  const district = typeof sp.district === 'string' ? sp.district : 'all';
  const sort =
    sp.sort === 'price_asc' || sp.sort === 'price_desc' ? sp.sort : 'newest';
  const availability = sp.availability === 'all' ? 'all' : 'available';
  const page = Math.max(1, Number(sp.page) || 1);

  const [productsData, categoriesData, locationsData, categoryCounts] = await Promise.all([
    getProducts({ search, category, district, sort, availability, page, pageSize: 9 }),
    getCategories(),
    getLocations(),
    getCategoryCounts(),
  ]);

  const totalAvailable = Object.values(categoryCounts).reduce((sum, n) => sum + n, 0);

  const marketplaceSteps = [
    {
      number: '01',
      title: t('marketplace.step1Title'),
      body: t('marketplace.step1Body'),
    },
    {
      number: '02',
      title: t('marketplace.step2Title'),
      body: t('marketplace.step2Body'),
    },
    {
      number: '03',
      title: t('marketplace.step3Title'),
      body: t('marketplace.step3Body'),
    },
    {
      number: '04',
      title: t('marketplace.step4Title'),
      body: t('marketplace.step4Body'),
    },
  ];

  return (
    <div>
      <DemoBanner source={productsData.source} />

      {/* 1. Signature Durable .x-marketplace-opening: vertical charcoal rail + bottom-aligned photo */}
      <section className="grid grid-cols-[46px_minmax(0,1fr)] bg-ink text-ivory sm:grid-cols-[76px_minmax(0,1fr)] lg:min-h-[600px]">
        <div className="flex items-center justify-center border-r border-ivory/15 bg-ink py-8">
          <h1
            className="font-display text-xl font-semibold uppercase tracking-[0.14em] text-ivory/90 sm:text-3xl"
            style={{ writingMode: 'vertical-rl', transform: 'rotate(180deg)' }}
          >
            {t('marketplace.verticalTitle')}
          </h1>
        </div>

        <div className="relative flex min-h-[480px] items-end overflow-hidden lg:min-h-[600px]">
          <div className="absolute inset-0">
            <SafeImage
              src="/images/produce-mixed-harvest.jpg"
              alt={t('extraLabels.marketplaceHeroAlt')}
              priority
              className="h-full w-full object-cover object-[center_45%]"
            />
          </div>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/52 to-black/20"
          />

          <div className="relative z-10 mx-auto w-full max-w-[1160px] px-5 pt-24 pb-10 sm:px-8 lg:px-12 lg:pb-14">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-gold">
              {t('marketplace.heroEyebrow')}
            </p>
            <h2 className="mt-3 max-w-3xl font-display text-[clamp(2.1rem,4.4vw,3.75rem)] font-medium leading-[1.06] tracking-[-0.035em] text-ivory">
              {t('marketplace.heroTitle')}
            </h2>
            <p className="mt-4 max-w-2xl text-sm leading-relaxed text-ivory/85 sm:text-base">
              {t('marketplace.heroDesc')}
            </p>
            <div className="mt-7 flex flex-wrap items-center gap-4">
              <Link
                href="/dashboard/seller"
                className={buttonClasses({ variant: 'gold', size: 'lg' })}
              >
                {t('marketplace.listProduce')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <a
                href="#marketplace-produce"
                className="editorial-link text-sm font-semibold text-ivory hover:text-gold"
              >
                {t('marketplace.exploreProduce')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </a>
            </div>

            <div className="mt-9 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-ivory/35 pt-4 text-xs text-ivory/80">
              <span className="font-mono tabular-nums">
                {t(
                  totalAvailable === 1
                    ? 'marketplace.availableCount'
                    : 'marketplace.availableCountPlural',
                  { count: totalAvailable }
                )}
              </span>
              <span aria-hidden="true" className="text-ivory/40">·</span>
              <span>
                {t('marketplace.activeCategories', { count: categoriesData.items.length })}
              </span>
              <span aria-hidden="true" className="text-ivory/40">·</span>
              <span>{t('marketplace.currencyLabel')}</span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Durable .x-marketplace-rail-section: horizontal snap-scroll category rail using real counts */}
      {categoriesData.items.length > 0 && (
        <section className="overflow-hidden border-b border-line bg-ivory py-12 lg:py-16">
          <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
            <div className="flex items-end justify-between gap-4">
              <h2 className="font-display text-[clamp(1.6rem,2.6vw,2.25rem)] font-medium tracking-[-0.025em] text-ink">
                {t('marketplace.whatLookingFor')}
              </h2>
              <Link
                href="/marketplace"
                className="editorial-link text-xs font-semibold text-raspberry shrink-0"
              >
                {t('marketplace.showAllCount', { count: totalAvailable })}
              </Link>
            </div>
          </div>

          <div className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-3 overflow-x-auto px-4 pb-2 sm:px-6 lg:px-8 xl:px-[max(2rem,calc((100vw-1440px)/2+2rem))]">
            {categoriesData.items.map((cat, idx) => {
              const count = categoryCounts[cat.slug] ?? 0;
              const isSelected = category === cat.slug;
              return (
                <Link
                  key={cat.id}
                  href={`/marketplace?category=${encodeURIComponent(cat.slug)}#marketplace-produce`}
                  className={
                    isSelected
                      ? 'flex w-[220px] shrink-0 snap-start flex-col justify-between bg-ink p-5 text-ivory transition-transform duration-200 hover:-translate-y-1 sm:w-[240px]'
                      : 'flex w-[220px] shrink-0 snap-start flex-col justify-between border border-line bg-stone p-5 text-ink transition-all duration-200 hover:-translate-y-1 hover:border-raspberry/50 sm:w-[240px]'
                  }
                >
                  <p className={isSelected ? 'font-mono text-xs text-ivory/75 tabular-nums' : 'font-mono text-xs text-muted tabular-nums'}>
                    {String(idx + 1).padStart(2, '0')} ·{' '}
                    {t(
                      count === 1
                        ? 'marketplace.listingCount'
                        : 'marketplace.listingCountPlural',
                      { count }
                    )}
                  </p>
                  <p className="mt-5 font-display text-lg font-semibold leading-snug">
                    {getProductCategoryDisplayName(locale, cat.name, cat.slug)}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* 3. Live Supabase Marketplace Explorer */}
      <section id="marketplace-produce" className="scroll-mt-20 bg-ivory py-12 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <MarketplaceExplorer
            initialData={productsData}
            categories={categoriesData.items}
            categoryCounts={categoryCounts}
            totalAvailable={totalAvailable}
            locations={locationsData.items}
            initialFilters={{ search, category, district, sort, availability }}
          />
        </div>
      </section>

      {/* 4. Durable .x-marketplace-tiles: 2-column detail tiles */}
      <section className="bg-cream py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="max-w-xl">
            <p className="font-mono text-xs font-medium text-raspberry">
              {t('marketplace.tilesKicker')}
            </p>
            <h2 className="mt-2 font-display text-[clamp(1.85rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
              {t('marketplace.tilesTitle')}
            </h2>
          </Reveal>
          <div className="mt-10 grid gap-4 md:grid-cols-2">
            <Reveal className="flex flex-col justify-between bg-ivory p-8 sm:p-10">
              <div>
                <p className="font-mono text-xs text-raspberry">
                  {t('marketplace.tileSellersLabel')}
                </p>
                <h3 className="mt-3 font-display text-2xl font-medium text-ink sm:text-3xl">
                  {t('marketplace.tileSellersTitle')}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-muted">
                  {t('marketplace.tileSellersDesc')}
                </p>
              </div>
              <Link
                href="/dashboard/seller"
                className="editorial-link self-start mt-7 text-sm font-semibold text-raspberry"
              >
                {t('marketplace.tileSellersLink')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>

            <Reveal delay={0.08} className="flex flex-col justify-between bg-ink p-8 text-ivory sm:p-10">
              <div>
                <p className="font-mono text-xs text-gold">
                  {t('marketplace.tileBuyersLabel')}
                </p>
                <h3 className="mt-3 font-display text-2xl font-medium text-ivory sm:text-3xl">
                  {t('marketplace.tileBuyersTitle')}
                </h3>
                <p className="mt-3 max-w-md text-sm leading-relaxed text-ivory/80">
                  {t('marketplace.tileBuyersDesc')}
                </p>
              </div>
              <Link
                href="/ask-kigezi"
                className="editorial-link self-start mt-7 text-sm font-semibold text-ivory hover:text-gold"
              >
                {t('marketplace.tileBuyersLink')}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 5. Durable .x-marketplace-route: 0.85fr / 1.15fr numbered step list */}
      <section className="bg-ivory py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('marketplace.howKicker')}
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.85rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('marketplace.howTitle')}
              </h2>
            </Reveal>
            <Reveal delay={0.08} className="border-t border-line">
              {marketplaceSteps.map((step) => (
                <article
                  key={step.number}
                  className="grid grid-cols-[44px_1fr] gap-4 border-b border-line py-6"
                >
                  <span className="font-mono text-sm font-semibold text-raspberry tabular-nums">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">
                      {step.body}
                    </p>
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
