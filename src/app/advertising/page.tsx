import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowDown, ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { getAdvertisingPackages } from '@/lib/services/marketplace';
import { formatUGX } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/Reveal';
import { CampaignApplicationForm } from '@/components/advertising/CampaignApplicationForm';
import { getServerI18n } from '@/i18n/server';
import { getAdPackageLocalized } from '@/i18n/translate';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('meta.advertisingTitle'),
    description: t('meta.advertisingDescription'),
  };
}

export default async function AdvertisingPage() {
  const [{ items: packages, source }, { locale, t }] = await Promise.all([
    getAdvertisingPackages(),
    getServerI18n(),
  ]);

  const comparisonRows = [
    {
      feature: t('advertising.row1Feature'),
      basic: '10,000',
      standard: '30,000',
      premium: '50,000',
      mono: true,
    },
    {
      feature: t('advertising.row2Feature'),
      basic: t('advertising.row2Basic'),
      standard: t('advertising.row2Standard'),
      premium: t('advertising.row2Premium'),
    },
    {
      feature: t('advertising.row3Feature'),
      basic: t('advertising.row3Basic'),
      standard: t('advertising.row3Standard'),
      premium: t('advertising.row3Premium'),
    },
    {
      feature: t('advertising.row4Feature'),
      basic: t('advertising.row4Basic'),
      standard: t('advertising.row4Standard'),
      premium: t('advertising.row4Premium'),
    },
    {
      feature: t('advertising.row5Feature'),
      basic: t('advertising.row5Val'),
      standard: t('advertising.row5Val'),
      premium: t('advertising.row5Val'),
    },
  ];

  const placementSteps = [
    {
      number: '01',
      title: t('advertising.step1Title'),
      body: t('advertising.step1Body'),
    },
    {
      number: '02',
      title: t('advertising.step2Title'),
      body: t('advertising.step2Body'),
    },
    {
      number: '03',
      title: t('advertising.step3Title'),
      body: t('advertising.step3Body'),
    },
  ];

  return (
    <div>
      <DemoBanner source={source} />

      {/* 1. Signature Durable .x-advertise-opening: split layout + circular accent hill emblem */}
      <section className="bg-ivory py-14 lg:py-20">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)] lg:gap-16">
            <div>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('advertising.eyebrow')}
              </p>
              <h1 className="mt-4 font-display text-[clamp(2.35rem,4.4vw,4rem)] font-medium leading-[1.06] tracking-[-0.035em] text-ink">
                {t('advertising.heroTitle')}
              </h1>
              <p className="mt-5 max-w-xl text-sm leading-relaxed text-muted sm:text-base">
                {t('advertising.heroDesc')}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <a
                  href="#apply"
                  className={buttonClasses({ variant: 'primary', size: 'lg' })}
                >
                  {t('advertising.applyCampaign')}
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
                <Link
                  href="/contact"
                  className="editorial-link text-sm font-semibold text-ink hover:text-raspberry"
                >
                  {t('advertising.askTeam')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </div>

            <div className="relative aspect-[4/3] min-h-[320px] w-full overflow-hidden bg-stone lg:min-h-[480px]">
              <SafeImage
                src="/images/produce-honey-coffee.jpg"
                alt={t('extraLabels.advertisingHeroAlt')}
                priority
                className="h-full w-full object-cover"
              />
              {/* Signature Durable circular corner emblem */}
              <div
                aria-hidden="true"
                className="absolute right-5 bottom-5 grid h-[108px] w-[108px] place-items-center rounded-full bg-gold text-ink sm:h-[128px] sm:w-[128px]"
              >
                <svg
                  viewBox="0 0 100 100"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2.2"
                  className="h-[74%] w-[74%]"
                >
                  <circle cx="50" cy="50" r="38" />
                  <path d="M21 60c14-22 30-20 58-28M24 69c17-16 32-13 52-16M36 33c7 11 10 21 10 38" />
                </svg>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Durable .x-advertise-rail-section: warm cream band with flat ivory package cards */}
      <section className="border-y border-line bg-cream py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-16">
          <div>
            <Reveal className="max-w-2xl">
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('advertising.whoKicker')}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('advertising.whoTitle')}
              </h2>
              <p className="mt-2 text-sm text-muted">
                {t('advertising.whoSub')}
              </p>
            </Reveal>

            <StaggerGrid className="mt-10 grid gap-5 md:grid-cols-3">
              {packages.map((pkg) => {
                const highlighted = pkg.code === 'standard';
                const localized = getAdPackageLocalized(locale, pkg);
                return (
                  <StaggerItem key={pkg.id} className="h-full">
                    <div
                      className={
                        highlighted
                          ? 'flex h-full flex-col border-2 border-raspberry bg-ivory p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                          : 'flex h-full flex-col border border-line bg-ivory p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                      }
                    >
                      <div className="flex items-baseline justify-between gap-2">
                        <h3 className="font-display text-2xl font-semibold text-ink">{localized.name}</h3>
                        {highlighted && (
                          <span className="text-xs font-semibold uppercase tracking-[0.08em] text-raspberry">
                            {t('home.popularBadge')}
                          </span>
                        )}
                      </div>
                      <p className="mt-4 font-mono text-3xl font-semibold text-raspberry tabular-nums leading-none">
                        {formatUGX(pkg.monthly_price)}
                      </p>
                      <p className="mt-1.5 text-xs text-muted">{t('home.perMonthUgx')}</p>
                      <p className="mt-4 text-sm leading-relaxed text-muted">{localized.description}</p>
                      <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-ink">
                        {localized.benefits.map((b) => (
                          <li key={b} className="flex items-start gap-2.5">
                            <Check className="mt-0.5 h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                            <span>{b}</span>
                          </li>
                        ))}
                      </ul>
                      <div className="mt-auto pt-8">
                        <a
                          href="#apply"
                          className={buttonClasses({
                            variant: highlighted ? 'primary' : 'outline',
                            size: 'md',
                            className: 'w-full',
                          })}
                        >
                          {t('advertising.selectPackage', { name: localized.name })}
                          <ArrowRight className="h-4 w-4" aria-hidden="true" />
                        </a>
                      </div>
                    </div>
                  </StaggerItem>
                );
              })}
            </StaggerGrid>
          </div>

          <Reveal>
            <div className="space-y-5">
              <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink">
                {t('advertising.compareTitle')}
              </h2>
              <div className="overflow-x-auto border border-line bg-ivory">
                <table className="w-full min-w-[600px] border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-line bg-stone">
                      <th className="px-6 py-4 font-display font-semibold text-ink">
                        {t('advertising.colFeature')}
                      </th>
                      <th className="px-6 py-4 font-display font-semibold text-ink">
                        {t('advertising.colBasic')}
                      </th>
                      <th className="px-6 py-4 font-display font-semibold text-raspberry">
                        {t('advertising.colStandard')}
                      </th>
                      <th className="px-6 py-4 font-display font-semibold text-ink">
                        {t('advertising.colPremium')}
                      </th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {comparisonRows.map((row) => (
                      <tr key={row.feature} className="hover:bg-cream/45 transition-colors">
                        <td className="px-6 py-4 font-medium text-ink">{row.feature}</td>
                        <td className={`px-6 py-4 text-muted ${row.mono ? 'font-mono tabular-nums text-ink font-medium' : ''}`}>
                          {row.basic}
                        </td>
                        <td className={`px-6 py-4 bg-cream/35 ${row.mono ? 'font-mono tabular-nums text-raspberry font-semibold' : 'font-medium text-ink'}`}>
                          {row.standard}
                        </td>
                        <td className={`px-6 py-4 text-muted ${row.mono ? 'font-mono tabular-nums text-ink font-medium' : ''}`}>
                          {row.premium}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 3. Durable .x-advertise-placement: 0.9fr / 1.1fr split with hairline step list + live form */}
      <section className="bg-ivory py-16 lg:py-24">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8 space-y-16">
          <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
                {t('advertising.howKicker')}
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.85rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('advertising.howTitle')}
              </h2>
              <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
                {t('advertising.howDesc')}
              </p>
            </Reveal>

            <Reveal delay={0.08} className="border-t border-line">
              {placementSteps.map((step) => (
                <article
                  key={step.number}
                  className="grid grid-cols-[44px_1fr] gap-4 border-b border-line py-6"
                >
                  <span className="font-mono text-sm font-semibold text-raspberry tabular-nums">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-ink">{step.title}</h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-muted">{step.body}</p>
                  </div>
                </article>
              ))}
            </Reveal>
          </div>

          <Reveal id="apply" className="scroll-mt-24 space-y-4 border-t border-line pt-14">
            <div className="flex items-start gap-2.5 text-xs text-muted">
              <ShieldCheck className="mt-0.5 h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
              <p>{t('advertising.reviewNotice')}</p>
            </div>
            <CampaignApplicationForm packages={packages} />
          </Reveal>
        </div>
      </section>
    </div>
  );
}
