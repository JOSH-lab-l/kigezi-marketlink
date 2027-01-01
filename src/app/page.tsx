import Link from 'next/link';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
import {
  getAdvertisingPackages,
  getBusinesses,
  getCategories,
  getProducts,
} from '@/lib/services/marketplace';
import { getPublicContactConfig } from '@/lib/supabase/config';
import { formatUGX } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { BusinessCard } from '@/components/businesses/BusinessCard';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/Reveal';
import { HeroSection } from '@/components/home/HeroSection';

export const dynamic = 'force-dynamic';

const HARVEST_SHOWCASE = [
  {
    src: '/images/produce-irish-potatoes.jpg',
    alt: 'Freshly harvested red-skinned Irish potatoes from Kabale highlands',
    label: 'Highland Irish Potatoes',
    region: 'Kabale & Rubanda',
  },
  {
    src: '/images/produce-mixed-harvest.jpg',
    alt: 'Fresh tomatoes, cabbages, avocados, and dry red beans from Kigezi farms',
    label: 'Vegetables, Fruit & Dry Beans',
    region: 'Rukiga & Kisoro',
  },
  {
    src: '/images/produce-honey-coffee.jpg',
    alt: 'Golden raw honey, Arabica coffee beans, and fresh matooke',
    label: 'Raw Honey, Coffee & Matooke',
    region: 'Kanungu & Rukungiri',
  },
];

const KIGEZI_DISTRICTS = [
  'Kabale',
  'Rubanda',
  'Rukiga',
  'Kisoro',
  'Kanungu',
  'Rukungiri',
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Tell us what you offer',
    body: 'Farmers, wholesalers, and local enterprises publish produce with clear UGX pricing, unit sizes, stock quantities, and district location. Every public listing passes moderation.',
  },
  {
    number: '02',
    title: 'Be discovered through search or AI',
    body: 'Buyers browse by category, town, and availability—or ask Kigezi AI natural questions to locate active sellers and supplies matching real marketplace records.',
  },
  {
    number: '03',
    title: 'Choose how to connect and grow',
    body: 'Submit purchase requests backed by atomic stock validation that prevents overselling, reach businesses directly, or apply for monthly advertising.',
  },
];

export default async function HomePage() {
  const [featuredRes, categoriesRes, businessesRes, packagesRes] = await Promise.all([
    getProducts({ featuredOnly: true, pageSize: 6 }),
    getCategories(),
    getBusinesses(),
    getAdvertisingPackages(),
  ]);

  const contact = getPublicContactConfig();
  const source = featuredRes.source;
  const quickCategories = categoriesRes.items.slice(0, 4).map((cat) => ({
    name: cat.name,
    slug: cat.slug,
  }));
  const topCategories = categoriesRes.items.slice(0, 4);

  return (
    <div>
      <DemoBanner source={source} />

      {/* 1. .x-hero — Full-bleed dark-scrim hero matching Durable */}
      <HeroSection quickCategories={quickCategories} />

      {/* 2. .x-story — Exact 0.9fr / 1.1fr split with hairline-divided 3-column note strip */}
      <section className="bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 items-start">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                Connecting Kigezi
              </p>
              <h2 className="mt-3 max-w-[580px] font-display text-[clamp(2rem,3.4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                The right buyer may be closer than you think
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="max-w-2xl text-[clamp(17px,1.8vw,23px)] leading-[1.45] text-ink/90">
                Every listing begins with real work in the hills of Kabale, Rubanda, Rukiga, Kisoro, Kanungu, and Rukungiri. Kigezi MarketLink brings produce, suppliers, hospitality, and local enterprises into one organized digital place.
              </p>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
                Built around transparent Ugandan Shilling (UGX) pricing, direct enquiries, and grounded AI search that never invents sellers or stock.
              </p>

              <div className="mt-10 grid border-t border-line sm:grid-cols-3">
                <div className="py-5 sm:pr-5 sm:border-r sm:border-line">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    6 Kigezi districts
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    Rooted in Kabale and built for the wider region
                  </span>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:px-5 sm:border-r sm:border-line">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    UGX pricing
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    Clear unit sizes and real stock availability
                  </span>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:pl-5">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    Human moderation
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    Listings reviewed before public display
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. .x-offers — Exact 1.35fr / 1fr / 1fr asymmetric bento with tall photo + forest contrast tile */}
      <section className="bg-cream py-[72px] lg:py-[96px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                Explore Categories
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                From the field to the town centre
              </h2>
            </div>
            <Link
              href="/marketplace"
              className="editorial-link text-sm font-semibold text-ink hover:text-forest whitespace-nowrap shrink-0"
            >
              Browse full catalog
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <div className="mt-10 grid gap-3 lg:grid-cols-[1.35fr_1fr_1fr] lg:grid-rows-[290px_290px]">
            {/* Tall left featured photo card spanning 2 rows (.x-offer-feature) */}
            <Link
              href="/marketplace"
              className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden bg-forest-deep p-7 text-ivory lg:row-span-2 lg:min-h-0"
            >
              <div className="absolute inset-0">
                <SafeImage
                  src="/images/produce-irish-potatoes.jpg"
                  alt="Freshly harvested red-skinned Irish potatoes from Kabale District"
                  className="transition-transform duration-500 ease-out group-hover:scale-105"
                />
              </div>
              <div
                aria-hidden="true"
                className="absolute inset-0 bg-gradient-to-t from-forest-deep/90 via-forest-deep/35 to-transparent"
              />
              <div className="relative z-10 max-w-sm">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                  Kigezi Marketplace
                </p>
                <h3 className="mt-2 font-display text-[clamp(1.5rem,2.2vw,2.2rem)] font-medium leading-[1.12] text-ivory">
                  Know what&apos;s available before you set out
                </h3>
                <span className="editorial-link mt-4 text-sm font-semibold text-ivory group-hover:text-gold">
                  Explore all produce
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>

            {/* Four sharp flat editorial tiles — echoing Durable's .x-offer-olive contrast on tile 2 */}
            {topCategories.map((cat, idx) => {
              const isAccentTile = idx === 1;
              return (
                <Link
                  key={cat.id}
                  href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                  className={
                    isAccentTile
                      ? 'group flex min-h-[220px] flex-col justify-between bg-forest p-7 text-ivory transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                      : 'group flex min-h-[220px] flex-col justify-between bg-ivory p-7 text-ink transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                  }
                >
                  <div>
                    <p
                      className={
                        isAccentTile
                          ? 'font-mono text-xs text-ivory/75 tabular-nums'
                          : 'font-mono text-xs text-muted tabular-nums'
                      }
                    >
                      0{idx + 1}
                    </p>
                    <h3
                      className={
                        isAccentTile
                          ? 'mt-2.5 font-display text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight text-ivory'
                          : 'mt-2.5 font-display text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight text-ink transition-colors group-hover:text-forest'
                      }
                    >
                      {cat.name}
                    </h3>
                    <p
                      className={
                        isAccentTile
                          ? 'mt-2 text-sm leading-relaxed text-ivory/80 line-clamp-2'
                          : 'mt-2 text-sm leading-relaxed text-muted line-clamp-2'
                      }
                    >
                      {cat.description}
                    </p>
                  </div>
                  <span
                    className={
                      isAccentTile
                        ? 'editorial-link self-start mt-5 text-xs font-semibold text-ivory group-hover:text-gold'
                        : 'editorial-link self-start mt-5 text-xs font-semibold text-ink group-hover:text-forest'
                    }
                  >
                    Browse listings
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                </Link>
              );
            })}
          </div>

          {categoriesRes.items.length > 4 && (
            <div className="mt-8 grid gap-x-6 gap-y-3 border-t border-line pt-6 sm:grid-cols-2 lg:grid-cols-4">
              {categoriesRes.items.slice(4).map((cat) => (
                <Link
                  key={cat.id}
                  href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                  className="editorial-link justify-between text-sm font-medium text-ink hover:text-forest"
                >
                  <span className="truncate">{cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. .x-gallery — Exact 300px left intro beside featured produce / 3-photo strip */}
      <section className="overflow-hidden bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                Marketplace Listings
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Every listing begins with real work
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                {source === 'demo'
                  ? 'Showing clearly labelled sample preview listings.'
                  : featuredRes.items.length > 0
                  ? 'Approved active produce listings published directly by Kigezi farmers and suppliers in UGX.'
                  : 'Approved harvests appear here as local sellers publish listings across Kabale and greater Kigezi.'}
              </p>
              <div className="mt-6 flex flex-col items-start gap-3">
                <Link
                  href="/marketplace"
                  className="editorial-link text-sm font-semibold text-ink hover:text-forest"
                >
                  View all produce
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                {featuredRes.items.length === 0 && (
                  <Link
                    href="/dashboard/seller"
                    className={buttonClasses({ variant: 'primary', size: 'sm' })}
                  >
                    List your produce
                  </Link>
                )}
              </div>
            </Reveal>

            <div>
              {featuredRes.items.length > 0 ? (
                <StaggerGrid className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  {featuredRes.items.slice(0, 3).map((product) => (
                    <StaggerItem key={product.id} className="h-full">
                      <ProductCard product={product} />
                    </StaggerItem>
                  ))}
                </StaggerGrid>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3">
                  {HARVEST_SHOWCASE.map((item) => (
                    <div key={item.label} className="group overflow-hidden bg-stone">
                      <div className="aspect-[3/4] w-full overflow-hidden bg-cream">
                        <SafeImage
                          src={item.src}
                          alt={item.alt}
                          className="transition-transform duration-500 ease-out group-hover:scale-105"
                        />
                      </div>
                      <div className="p-4">
                        <p className="text-xs text-muted">{item.region}</p>
                        <p className="mt-1 font-display text-base font-semibold text-ink">
                          {item.label}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {featuredRes.items.length > 3 && (
            <StaggerGrid className="mt-10 grid gap-5 border-t border-line pt-10 sm:grid-cols-2 lg:grid-cols-3">
              {featuredRes.items.slice(3).map((product) => (
                <StaggerItem key={product.id} className="h-full">
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          )}
        </div>
      </section>

      {/* 5. .x-voices — Inverse deep-forest band for Business Directory discovery */}
      <section className="bg-forest-deep py-[72px] text-ivory lg:py-[100px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-gold">
                Business Directory
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ivory">
                Know who&apos;s around the corner
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ivory/75">
                Discover active agricultural suppliers, shops, hotels, restaurants, and services across Kigezi.
              </p>
            </div>
            <Link
              href="/businesses"
              className="editorial-link text-sm font-semibold text-ivory hover:text-gold whitespace-nowrap shrink-0"
            >
              Discover local businesses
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
            <Reveal className="mt-10 grid items-stretch gap-0 bg-ivory text-ink lg:grid-cols-12">
              <div className="relative aspect-[16/10] overflow-hidden bg-cream lg:col-span-6 lg:aspect-auto">
                <SafeImage
                  src="/images/business-local-market.jpg"
                  alt="Local produce depot and agricultural business in Kabale District"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="flex flex-col justify-center p-8 sm:p-10 lg:col-span-6 lg:p-12">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                  Local Enterprises
                </p>
                <h3 className="mt-3 font-display text-2xl font-medium leading-tight text-ink sm:text-3xl">
                  Bring your shop, depot, hotel, or transport service online
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[15px]">
                  No active businesses have been published to the live directory yet. Register your enterprise so buyers and visitors across Kabale and greater Kigezi can reach you directly.
                </p>
                <div className="mt-7 flex flex-wrap gap-3">
                  <Link
                    href="/dashboard/business"
                    className={buttonClasses({ variant: 'primary', size: 'md' })}
                  >
                    Register your business
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/businesses"
                    className={buttonClasses({ variant: 'outline', size: 'md' })}
                  >
                    View directory
                  </Link>
                </div>
              </div>
            </Reveal>
          )}

          <div className="mt-10 flex items-center gap-2 border-t border-ivory/20 pt-5 text-xs text-ivory/75">
            <ShieldCheck className="h-4 w-4 text-lime shrink-0" aria-hidden="true" />
            <p>
              No synthetic reviews or invented testimonials. Verified badges appear only after administrator confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* 6. .x-join — Exact 1fr / 1fr split with hairline-divided 01 / 02 / 03 rows */}
      <section className="bg-cream py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                Join Kigezi MarketLink
              </p>
              <h2 className="mt-3 max-w-[560px] font-display text-[clamp(2rem,3.4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Let&apos;s make your business easier to find
              </h2>
              <p className="mt-4 max-w-[500px] text-[15px] leading-relaxed text-muted">
                Serving {KIGEZI_DISTRICTS.join(', ')} with one organized platform for agricultural produce, local enterprises, and grounded AI discovery.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-4">
                <Link
                  href="/auth/register"
                  className={buttonClasses({ variant: 'primary', size: 'lg' })}
                >
                  Create account
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/dashboard/seller"
                  className="editorial-link text-sm font-semibold text-ink hover:text-forest"
                >
                  Open seller studio
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.08} className="border-t border-line-strong/60">
              {WORKFLOW_STEPS.map((step) => (
                <article
                  key={step.number}
                  className="grid grid-cols-[44px_1fr] gap-4 border-b border-line-strong/60 py-6"
                >
                  <span className="font-mono text-sm font-semibold text-forest tabular-nums">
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

      {/* 7. Kigezi AI grounded spotlight */}
      <section className="bg-ivory py-[72px] lg:py-[92px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal>
            <div className="grid items-center gap-10 lg:grid-cols-[300px_1fr] lg:gap-14">
              <div className="mx-auto aspect-square w-full max-w-[260px] overflow-hidden bg-cream lg:mx-0">
                <img
                  src="/illustrations/kigezi-ai-mascot.jpg"
                  alt="Kigezi AI friendly smiling sprout mascot holding fresh highland vegetables"
                  className="h-full w-full object-cover"
                />
              </div>
              <div className="space-y-4">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                  Grounded Assistant
                </p>
                <h2 className="font-display text-[clamp(1.9rem,3.2vw,2.9rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                  Ask a better question with Kigezi AI
                </h2>
                <p className="max-w-2xl text-[15px] leading-relaxed text-muted">
                  Ask practical questions like &ldquo;Where can I buy 10 bags of Irish potatoes in Kabale?&rdquo; or &ldquo;Which suppliers have fresh tomatoes?&rdquo; Kigezi AI cites only real marketplace records—never invented sellers, stock, or prices.
                </p>
                <div className="flex flex-wrap items-center gap-5 pt-2">
                  <Link
                    href="/ask-kigezi"
                    className={buttonClasses({ variant: 'primary', size: 'lg' })}
                  >
                    Open Kigezi AI
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                  <Link
                    href="/about"
                    className="editorial-link text-sm font-semibold text-ink hover:text-forest"
                  >
                    How it stays accurate
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </section>

      {/* 8. Advertising packages — Durable flat cards on warm stone */}
      <section className="border-t border-line bg-stone py-[72px] lg:py-[96px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                Advertising
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Put your business where local customers look
              </h2>
            </div>
            <Link
              href="/advertising"
              className="editorial-link text-sm font-semibold text-ink hover:text-forest whitespace-nowrap shrink-0"
            >
              Compare packages
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </Reveal>

          <StaggerGrid className="mt-10 grid gap-5 md:grid-cols-3">
            {packagesRes.items.map((pkg) => {
              const highlighted = pkg.code === 'standard';
              return (
                <StaggerItem key={pkg.id} className="h-full">
                  <div
                    className={
                      highlighted
                        ? 'flex h-full flex-col border-2 border-forest bg-ivory p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                        : 'flex h-full flex-col border border-line bg-ivory p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                    }
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold text-ink">{pkg.name}</h3>
                      {highlighted && (
                        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-forest">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-4 font-mono text-3xl font-semibold text-forest tabular-nums leading-none">
                      {formatUGX(pkg.monthly_price)}
                    </p>
                    <p className="mt-1.5 text-xs text-muted">per month · Ugandan Shillings</p>
                    <p className="mt-4 text-sm leading-relaxed text-muted">{pkg.description}</p>
                    <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-ink">
                      {pkg.benefits.map((b) => (
                        <li key={b} className="flex items-start gap-2.5">
                          <Check className="mt-0.5 h-4 w-4 text-forest shrink-0" aria-hidden="true" />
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
                        Apply for {pkg.name}
                      </Link>
                    </div>
                  </div>
                </StaggerItem>
              );
            })}
          </StaggerGrid>
        </div>
      </section>

      {/* 9. .x-contact — Durable 0.9fr / 1.1fr closing contact band */}
      <section className="border-t border-line bg-ivory py-[72px] lg:py-[96px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <p className="text-xs font-semibold uppercase tracking-[0.12em] text-forest">
                Get in touch
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Tell us what you&apos;re looking for
              </h2>
              <p className="mt-4 max-w-[470px] text-[15px] leading-relaxed text-muted">
                Reach our Kabale team for seller onboarding, business verification, advertising applications, or marketplace feedback.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="border-t border-line">
              <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                <span className="text-muted">Base location</span>
                <span className="font-semibold text-ink text-right">{contact.address}</span>
              </div>
              {contact.phone && (
                <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                  <span className="text-muted">Phone</span>
                  <a href={`tel:${contact.phone}`} className="editorial-link font-mono font-bold text-forest tabular-nums">
                    {contact.phone}
                  </a>
                </div>
              )}
              {contact.email && (
                <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                  <span className="text-muted">Email</span>
                  <a href={`mailto:${contact.email}`} className="editorial-link font-semibold text-forest break-all">
                    {contact.email}
                  </a>
                </div>
              )}
              <div className="flex flex-wrap items-center gap-4 pt-7">
                <Link
                  href="/contact"
                  className={buttonClasses({ variant: 'primary', size: 'lg' })}
                >
                  Send us an enquiry
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/about"
                  className="editorial-link text-sm font-semibold text-ink hover:text-forest"
                >
                  About Kigezi MarketLink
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
