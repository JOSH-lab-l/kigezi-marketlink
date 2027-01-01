import Link from 'next/link';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import { getServerI18n } from '@/i18n/server';
import { getAdPackageLocalized, getProductCategoryDisplayName } from '@/i18n/translate';
import {
  getAdvertisingPackages,
  getBusinesses,
  getCategories,
  getProducts,
} from '@/lib/services/marketplace';
import { getPublicContactConfig } from '@/lib/supabase/config';
import { buildWhatsAppLink, formatUGX } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { BusinessCard } from '@/components/businesses/BusinessCard';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/Reveal';
import { HeroSection } from '@/components/home/HeroSection';
import { GalleryScrollCard } from '@/components/home/GalleryScrollCard';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [{ locale, t }, featuredRes, categoriesRes, businessesRes, packagesRes] =
    await Promise.all([
      getServerI18n(),
      getProducts({ featuredOnly: true, pageSize: 6 }),
      getCategories(),
      getBusinesses(),
      getAdvertisingPackages(),
    ]);

  const harvestShowcase = [
    {
      src: '/images/produce-irish-potatoes.jpg',
      alt: t('extraLabels.harvest1Alt'),
      label: t('home.harvest1Label'),
      region: t('home.harvest1Region'),
    },
    {
      src: '/images/produce-mixed-harvest.jpg',
      alt: t('extraLabels.harvest2Alt'),
      label: t('home.harvest2Label'),
      region: t('home.harvest2Region'),
    },
    {
      src: '/images/produce-honey-coffee.jpg',
      alt: t('extraLabels.harvest3Alt'),
      label: t('home.harvest3Label'),
      region: t('home.harvest3Region'),
    },
  ];

  const workflowSteps = [
    { number: '01', title: t('home.step1Title'), body: t('home.step1Body') },
    { number: '02', title: t('home.step2Title'), body: t('home.step2Body') },
    { number: '03', title: t('home.step3Title'), body: t('home.step3Body') },
  ];

  const conversationRoles = [
    { role: t('home.role1Title'), body: t('home.role1Body') },
    { role: t('home.role2Title'), body: t('home.role2Body') },
    { role: t('home.role3Title'), body: t('home.role3Body') },
  ];

  const contact = getPublicContactConfig();
  const waLink = buildWhatsAppLink(
    contact.whatsapp || contact.phone,
    t('extraLabels.whatsappGreetingGeneral')
  );
  const source = featuredRes.source;
  const quickCategories = categoriesRes.items.slice(0, 4).map((cat) => ({
    name: cat.name,
    slug: cat.slug,
  }));

  return (
    <div>
      <DemoBanner source={source} />

      <HeroSection quickCategories={quickCategories} />

      {/* 2. #story — 01 / Why we're building this */}
      <section id="story" className="bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 items-start">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('home.storyKicker')}
              </p>
              <h2 className="mt-3 max-w-[580px] font-display text-[clamp(2rem,3.4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('home.storyTitle')}
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="max-w-2xl text-[clamp(17px,1.8vw,23px)] leading-[1.45] text-ink/90">
                {t('home.storyLead')}
              </p>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
                {t('home.storyBody')}
              </p>

              <div className="mt-10 grid border-t border-line sm:grid-cols-3">
                <div className="py-5 sm:pr-5 sm:border-r sm:border-line">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    {t('home.pillar1Title')}
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    {t('home.pillar1Desc')}
                  </span>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:px-5 sm:border-r sm:border-line">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    {t('home.pillar2Title')}
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    {t('home.pillar2Desc')}
                  </span>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:pl-5">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    {t('home.pillar3Title')}
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    {t('home.pillar3Desc')}
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. #offers — 02 / What belongs here */}
      <section id="offers" className="bg-cream py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('home.offersKicker')}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('home.offersTitle')}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted sm:text-[15px]">
                {t('home.offersSub')}
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-3 lg:grid-cols-[1.35fr_1fr_1fr] lg:grid-rows-[minmax(290px,auto)_minmax(290px,auto)]">
            <Link
              href="/marketplace"
              className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden bg-ink p-7 text-ivory lg:row-span-2 lg:min-h-0"
            >
              <div className="absolute inset-0">
                <SafeImage
                  src="/images/produce-irish-potatoes.jpg"
                  alt={t('extraLabels.offerHeroAlt')}
                  className="transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/38 to-transparent"
              />
              <div className="relative z-10 max-w-sm">
                <p className="font-mono text-xs text-gold">
                  {t('home.offerHeroLabel')}
                </p>
                <h3 className="mt-2 font-display text-[clamp(1.5rem,2.2vw,2.2rem)] font-medium leading-[1.12] text-ivory">
                  {t('home.offerHeroTitle')}
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ivory/85">
                  {t('home.offerHeroDesc')}
                </p>
                <span className="editorial-link mt-4 text-sm font-semibold text-ivory group-hover:text-gold">
                  {t('home.offerHeroLink')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>

            <Link
              href="/businesses"
              className="group flex min-h-[220px] flex-col justify-between bg-ivory p-7 text-ink transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-muted">{t('home.offer1Label')}</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.35rem,1.9vw,1.8rem)] font-medium leading-tight text-ink transition-colors group-hover:text-raspberry">
                  {t('home.offer1Title')}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t('home.offer1Desc')}
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ink group-hover:text-raspberry">
                {t('home.offer1Link')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/ask-kigezi"
              className="group flex min-h-[220px] flex-col justify-between bg-ink p-7 text-ivory transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-ivory/75">{t('home.offer2Label')}</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.35rem,1.9vw,1.8rem)] font-medium leading-tight text-ivory">
                  {t('home.offer2Title')}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/80">
                  {t('home.offer2Desc')}
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ivory group-hover:text-gold">
                {t('home.offer2Link')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/dashboard/seller"
              className="group flex min-h-[220px] flex-col justify-between bg-ivory p-7 text-ink transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-muted">{t('home.offer3Label')}</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.35rem,1.9vw,1.8rem)] font-medium leading-tight text-ink transition-colors group-hover:text-raspberry">
                  {t('home.offer3Title')}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t('home.offer3Desc')}
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ink group-hover:text-raspberry">
                {t('home.offer3Link')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            <Link
              href="/advertising"
              className="group flex min-h-[220px] flex-col justify-between bg-ivory p-7 text-ink transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-muted">{t('home.offer4Label')}</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.35rem,1.9vw,1.8rem)] font-medium leading-tight text-ink transition-colors group-hover:text-raspberry">
                  {t('home.offer4Title')}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  {t('home.offer4Desc')}
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ink group-hover:text-raspberry">
                {t('home.offer4Link')}
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>
          </div>

          {categoriesRes.items.length > 0 && (
            <div className="mt-8 grid gap-x-6 gap-y-3 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {categoriesRes.items.slice(0, 8).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                  className="editorial-link justify-between text-sm font-medium text-ink hover:text-raspberry"
                >
                  <span className="truncate">
                    {getProductCategoryDisplayName(locale, cat.name, cat.slug)}
                  </span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. #gallery — 03 / Around the market */}
      <section id="gallery" className="overflow-x-clip bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('home.galleryKicker')}
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('home.galleryTitle')}
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {t('home.galleryDesc')}
              </p>
              <div className="mt-6 flex flex-col items-start gap-3">
                <Link
                  href="/businesses"
                  className="editorial-link text-sm font-semibold text-ink hover:text-raspberry"
                >
                  {t('home.galleryLinkDirectory')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/marketplace"
                  className="editorial-link text-sm font-semibold text-raspberry"
                >
                  {t('home.galleryLinkProduce')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <div className="py-3">
              {featuredRes.items.length > 0 ? (
                <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredRes.items.slice(0, 3).map((product, index) => (
                    <GalleryScrollCard key={product.id} index={index}>
                      <ProductCard product={product} disableHoverLift />
                    </GalleryScrollCard>
                  ))}
                </div>
              ) : (
                <div className="grid gap-6 sm:grid-cols-3">
                  {harvestShowcase.map((item, index) => (
                    <GalleryScrollCard key={item.label} index={index}>
                      <div className="group h-full overflow-hidden bg-stone transition-colors duration-300 hover:bg-surface">
                        <div className="aspect-[3/4] w-full overflow-hidden bg-cream">
                          <SafeImage
                            src={item.src}
                            alt={item.alt}
                            className="transition-transform duration-700 ease-out group-hover:scale-105"
                          />
                        </div>
                        <div className="p-4">
                          <p className="font-mono text-xs text-raspberry">{item.label}</p>
                          <p className="mt-1 font-display text-base font-semibold text-ink transition-colors duration-300 group-hover:text-raspberry">
                            {item.region}
                          </p>
                        </div>
                      </div>
                    </GalleryScrollCard>
                  ))}
                </div>
              )}
            </div>
          </div>

          {featuredRes.items.length > 3 && (
            <div className="mt-12 grid gap-6 border-t border-line py-3 pt-12 sm:grid-cols-2 lg:grid-cols-3">
              {featuredRes.items.slice(3).map((product, index) => (
                <GalleryScrollCard key={product.id} index={index}>
                  <ProductCard product={product} disableHoverLift />
                </GalleryScrollCard>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 5. #voices — 04 / The connections that matter */}
      <section id="voices" className="bg-ink py-[72px] text-ivory lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-gold">
                {t('home.voicesKicker')}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ivory">
                {t('home.voicesTitle')}
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ivory/75">
                {t('home.voicesDesc')}
              </p>
            </div>
            <Link
              href="/businesses"
              className="editorial-link text-sm font-semibold text-ivory hover:text-gold whitespace-nowrap shrink-0"
            >
              {t('home.voicesLink')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          {businessesRes.items.length > 0 ? (
            <StaggerGrid className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {businessesRes.items.slice(0, 3).map((biz) => (
                <StaggerItem key={biz.id} className="h-full">
                  <BusinessCard business={biz} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          ) : (
            <div className="mt-10 grid gap-5 md:grid-cols-3">
              {conversationRoles.map((item) => (
                <div key={item.role} className="border border-ivory/20 bg-ivory/5 p-7">
                  <p className="font-display text-xl font-medium text-ivory">{item.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/80">{item.body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 flex items-center gap-2 border-t border-ivory/20 pt-5 text-xs text-ivory/75">
            <ShieldCheck className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
            <p>{t('home.verificationNotice')}</p>
          </div>
        </div>
      </section>

      {/* 6. #join — 05 / Take part */}
      <section id="join" className="bg-cream py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('home.joinKicker')}
              </p>
              <h2 className="mt-3 max-w-[560px] font-display text-[clamp(2rem,3.4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('home.joinTitle')}
              </h2>
              <p className="mt-4 max-w-[500px] text-[15px] leading-relaxed text-muted">
                {t('home.joinDesc')}
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/auth/register"
                  className={buttonClasses({ variant: 'primary', size: 'lg' })}
                >
                  {t('home.joinCreateAccount')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/contact"
                  className="editorial-link text-sm font-semibold text-ink hover:text-raspberry"
                >
                  {t('home.joinSendEnquiry')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="border-t border-line-strong/60">
              {workflowSteps.map((step) => (
                <article
                  key={step.number}
                  className="grid grid-cols-[44px_1fr] gap-4 border-b border-line-strong/60 py-6"
                >
                  <span className="font-mono text-sm font-semibold text-raspberry tabular-nums">
                    {step.number}
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-medium text-ink">
                      {step.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-muted">
                      {step.body}
                    </p>
                  </div>
                </article>
              ))}
            </Reveal>
          </div>
        </div>
      </section>

      {/* Advertising packages */}
      <section className="border-t border-line bg-stone py-[72px] lg:py-[96px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('home.promoKicker')}
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('home.promoTitle')}
              </h2>
            </div>
            <Link
              href="/advertising"
              className="editorial-link text-sm font-semibold text-ink hover:text-raspberry whitespace-nowrap shrink-0"
            >
              {t('home.promoLink')}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <StaggerGrid className="mt-10 grid gap-5 md:grid-cols-3">
            {packagesRes.items.map((pkg) => {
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
                      <Link
                        href="/advertising#apply"
                        className={buttonClasses({
                          variant: highlighted ? 'primary' : 'outline',
                          size: 'md',
                          className: 'w-full',
                        })}
                      >
                        {t('home.applyForPackage', { name: localized.name })}
                      </Link>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 7. #enquiry — 06 / Kabale is the starting point */}
      <section id="enquiry" className="border-t border-line bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                {t('home.enquiryKicker')}
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                {t('home.enquiryTitle')}
              </h2>
              <p className="mt-4 max-w-[470px] text-[15px] leading-relaxed text-muted">
                {t('home.enquiryDesc')}
              </p>
            </Reveal>

            <Reveal delay={0.08} className="border-t border-line">
              <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                <span className="text-muted">{t('home.basedIn')}</span>
                <span className="font-semibold text-ink text-right">
                  {contact.isCustomAddress
                    ? contact.address
                    : t('extraLabels.defaultOfficeAddress')}
                </span>
              </div>
              {contact.phone && (
                <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                  <span className="text-muted">{t('home.call')}</span>
                  <a href={`tel:${contact.phone}`} className="editorial-link font-mono font-bold text-raspberry tabular-nums">
                    {contact.phone}
                  </a>
                </div>
              )}
              {waLink && (
                <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                  <span className="text-muted">{t('home.whatsApp')}</span>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link font-bold text-raspberry"
                  >
                    {t('home.startChat')}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </a>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-7">
                <Link
                  href="/contact"
                  className={buttonClasses({ variant: 'primary', size: 'lg' })}
                >
                  {t('home.sendUsEnquiry')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/ask-kigezi"
                  className="editorial-link text-sm font-semibold text-ink hover:text-raspberry"
                >
                  {t('home.openKigeziAi')}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>
          </div>
        </div>
      </section>
    </div>
  );
}
