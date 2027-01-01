import Link from 'next/link';
import { ArrowRight, Check, ShieldCheck } from 'lucide-react';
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

const HARVEST_SHOWCASE = [
  {
    src: '/images/produce-irish-potatoes.jpg',
    alt: 'Freshly harvested red-skinned Irish potatoes from Kabale highlands',
    label: '01 / From the farm',
    region: 'Irish potatoes & highland harvests',
  },
  {
    src: '/images/produce-mixed-harvest.jpg',
    alt: 'Fresh tomatoes, cabbages, avocados, and dry red beans from Kigezi farms',
    label: '02 / Across the counter',
    region: 'Vegetables, fruit & local depots',
  },
  {
    src: '/images/produce-honey-coffee.jpg',
    alt: 'Golden raw honey, Arabica coffee beans, and fresh matooke',
    label: '03 / At the doorstep',
    region: 'Honey, coffee & regional hospitality',
  },
];

const WORKFLOW_STEPS = [
  {
    number: '01',
    title: 'Tell us what you offer',
    body: 'Share your products or business type, location and the best way for customers to reach you.',
  },
  {
    number: '02',
    title: 'Talk through your listing',
    body: 'Set clear quantities, UGX prices and availability so local buyers can enquire with confidence.',
  },
  {
    number: '03',
    title: 'Choose how to be seen',
    body: 'Maintain a marketplace or directory presence, or apply for monthly promotion starting at UGX 10,000.',
  },
];

const CONVERSATION_ROLES = [
  {
    role: 'Produce sellers',
    body: 'Share the crop, available quantity, UGX price and pickup location clearly so buyers arrive ready to trade.',
  },
  {
    role: 'Restaurant & wholesale buyers',
    body: 'Check active nearby suppliers before the day starts instead of relying only on scattered phone calls.',
  },
  {
    role: 'Hospitality & tourism',
    body: 'Help guests and visitors discover trusted local shops, agricultural suppliers and places across Kabale.',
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
  const waLink = buildWhatsAppLink(
    contact.whatsapp || contact.phone,
    'Hello Kigezi MarketLink, I would like to enquire about the marketplace.'
  );
  const source = featuredRes.source;
  const quickCategories = categoriesRes.items.slice(0, 4).map((cat) => ({
    name: cat.name,
    slug: cat.slug,
  }));

  return (
    <div>
      <DemoBanner source={source} />

      {/* 1. #hero — Exact Durable full-bleed hero */}
      <HeroSection quickCategories={quickCategories} />

      {/* 2. #story — 01 / Why we're building this */}
      <section id="story" className="bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid gap-10 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16 items-start">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                01 / Why we&apos;re building this
              </p>
              <h2 className="mt-3 max-w-[580px] font-display text-[clamp(2rem,3.4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                The right buyer may be closer than you think
              </h2>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="max-w-2xl text-[clamp(17px,1.8vw,23px)] leading-[1.45] text-ink/90">
                Kabale&apos;s farmers, traders and businesses have plenty to offer. Finding one another should not depend on knowing the right person to call. Kigezi MarketLink puts local supply, useful details and direct enquiries in one mobile-friendly place.
              </p>
              <p className="mt-5 max-w-xl text-[15px] leading-relaxed text-muted">
                We&apos;re starting in Kabale and building for the wider Kigezi region. A customer can look for Irish potatoes or a place to stay; a seller can show what they have, where they are and how to reach them. Kigezi AI helps make those searches more useful.
              </p>

              <div className="mt-10 grid border-t border-line sm:grid-cols-3">
                <div className="py-5 sm:pr-5 sm:border-r sm:border-line">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    Find nearby
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    Browse by product and location.
                  </span>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:px-5 sm:border-r sm:border-line">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    Ask directly
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    Start a conversation with a seller.
                  </span>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:pl-5">
                  <strong className="block font-display text-[17px] font-semibold text-ink">
                    Grow locally
                  </strong>
                  <span className="mt-1.5 block text-xs text-muted">
                    Put Kigezi businesses in view.
                  </span>
                </div>
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* 3. #offers — 02 / What belongs here (exact 1.35fr / 1fr / 1fr Durable grid & copy) */}
      <section id="offers" className="bg-cream py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-raspberry">
                02 / What belongs here
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                From the field to the town centre
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-muted sm:text-[15px]">
                Produce, places and practical services, organised around how people actually shop and trade in Kabale.
              </p>
            </div>
          </Reveal>

          <div className="mt-10 grid gap-3 lg:grid-cols-[1.35fr_1fr_1fr] lg:grid-rows-[290px_290px]">
            {/* Tall left featured photo card spanning 2 rows */}
            <Link
              href="/marketplace"
              className="group relative flex min-h-[380px] flex-col justify-end overflow-hidden bg-ink p-7 text-ivory lg:row-span-2 lg:min-h-0"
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
                className="absolute inset-0 bg-gradient-to-t from-black/92 via-black/38 to-transparent"
              />
              <div className="relative z-10 max-w-sm">
                <p className="font-mono text-xs text-gold">
                  Marketplace / Local produce
                </p>
                <h3 className="mt-2 font-display text-[clamp(1.5rem,2.2vw,2.2rem)] font-medium leading-[1.12] text-ivory">
                  Know what&apos;s available before you set out
                </h3>
                <p className="mt-2.5 text-sm leading-relaxed text-ivory/85">
                  Look for Irish potatoes, beans, maize, tomatoes, avocados, honey and milk with quantity, location, UGX price and direct seller contact.
                </p>
                <span className="editorial-link mt-4 text-sm font-semibold text-ivory group-hover:text-gold">
                  Browse produce
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </span>
              </div>
            </Link>

            {/* 01 / Local discovery */}
            <Link
              href="/businesses"
              className="group flex min-h-[220px] flex-col justify-between bg-ivory p-7 text-ink transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-muted">01 / Local discovery</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight text-ink transition-colors group-hover:text-raspberry">
                  Businesses worth finding
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Find shops, hotels, restaurants, agricultural suppliers and tourism services in a directory made for local searches.
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ink group-hover:text-raspberry">
                Explore the directory
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            {/* 02 / Kigezi AI — Contrasting charcoal tile for visual balance */}
            <Link
              href="/ask-kigezi"
              className="group flex min-h-[220px] flex-col justify-between bg-ink p-7 text-ivory transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-ivory/75">02 / Kigezi AI</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight text-ivory">
                  Ask a better question
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ivory/80">
                  Narrow a search by product, supplier or business using grounded answers backed by real marketplace listings.
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ivory group-hover:text-gold">
                Start with Kigezi AI
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            {/* 03 / For sellers */}
            <Link
              href="/dashboard/seller"
              className="group flex min-h-[220px] flex-col justify-between bg-ivory p-7 text-ink transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-muted">03 / For sellers</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight text-ink transition-colors group-hover:text-raspberry">
                  Keep your stock in view
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Seller accounts and inventory tools let you add products, update UGX prices, manage stock and receive enquiries.
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ink group-hover:text-raspberry">
                Open seller studio
                <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
              </span>
            </Link>

            {/* 04 / Promotion */}
            <Link
              href="/advertising"
              className="group flex min-h-[220px] flex-col justify-between bg-ivory p-7 text-ink transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]"
            >
              <div>
                <p className="font-mono text-xs text-muted">04 / Promotion</p>
                <h3 className="mt-2.5 font-display text-[clamp(1.4rem,2vw,1.9rem)] font-medium leading-tight text-ink transition-colors group-hover:text-raspberry">
                  Make room for your business
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">
                  Monthly advertising packages start at UGX 10,000. Share what you sell and where your customers are.
                </p>
              </div>
              <span className="editorial-link self-start mt-5 text-xs font-semibold text-ink group-hover:text-raspberry">
                See advertising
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
                  <span className="truncate">{cat.name}</span>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 text-muted" aria-hidden="true" />
                </Link>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 4. #gallery — 03 / Around the market (exact 300px / 1fr Durable layout) */}
      <section id="gallery" className="overflow-x-clip bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-center gap-10 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-14">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                03 / Around the market
              </p>
              <h2 className="mt-3 font-display text-[clamp(1.9rem,3vw,2.75rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Every listing begins with real work
              </h2>
              <p className="mt-4 text-sm leading-relaxed text-muted">
                The harvest, the shop counter, the welcome at the door: Kigezi&apos;s marketplace is made of people, not just product names.
              </p>
              <div className="mt-6 flex flex-col items-start gap-3">
                <Link
                  href="/businesses"
                  className="editorial-link text-sm font-semibold text-ink hover:text-raspberry"
                >
                  Discover local businesses
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/marketplace"
                  className="editorial-link text-sm font-semibold text-raspberry"
                >
                  View all produce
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
                  {HARVEST_SHOWCASE.map((item, index) => (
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

      {/* 5. #voices — 04 / The connections that matter (inverse charcoal band, ZERO fake testimonials) */}
      <section id="voices" className="bg-ink py-[72px] text-ivory lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-gold">
                04 / The connections that matter
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ivory">
                A market built around a conversation
              </h2>
              <p className="mt-2 max-w-xl text-sm text-ivory/75">
                Different people come to a local marketplace looking for different things. These are the connections we make easier.
              </p>
            </div>
            <Link
              href="/businesses"
              className="editorial-link text-sm font-semibold text-ivory hover:text-gold whitespace-nowrap shrink-0"
            >
              Explore the directory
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
              {CONVERSATION_ROLES.map((item) => (
                <div key={item.role} className="border border-ivory/20 bg-ivory/5 p-7">
                  <p className="font-display text-xl font-medium text-ivory">{item.role}</p>
                  <p className="mt-3 text-sm leading-relaxed text-ivory/80">{item.body}</p>
                </div>
              ))}
            </div>
          )}

          <div className="mt-10 flex items-center gap-2 border-t border-ivory/20 pt-5 text-xs text-ivory/75">
            <ShieldCheck className="h-4 w-4 text-gold shrink-0" aria-hidden="true" />
            <p>
              No synthetic reviews or invented testimonials. Verified badges appear only after administrator confirmation.
            </p>
          </div>
        </div>
      </section>

      {/* 6. #join — 05 / Take part (exact Durable 1fr / 1fr split & copy) */}
      <section id="join" className="bg-cream py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-2 lg:gap-16">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                05 / Take part
              </p>
              <h2 className="mt-3 max-w-[560px] font-display text-[clamp(2rem,3.4vw,3.15rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Let&apos;s make your business easier to find
              </h2>
              <p className="mt-4 max-w-[500px] text-[15px] leading-relaxed text-muted">
                Grow produce, supply a kitchen, run a shop or welcome travellers? Create an account or get in touch to talk through your listing or monthly advertising.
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
                  href="/contact"
                  className="editorial-link text-sm font-semibold text-ink hover:text-raspberry"
                >
                  Send an enquiry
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

      {/* Advertising packages (live UGX data, Durable card rhythm) */}
      <section className="border-t border-line bg-stone py-[72px] lg:py-[96px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <Reveal className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-xs font-medium text-raspberry">
                Monthly promotion
              </p>
              <h2 className="mt-2 font-display text-[clamp(1.9rem,3.2vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Put your business where local customers look
              </h2>
            </div>
            <Link
              href="/advertising"
              className="editorial-link text-sm font-semibold text-ink hover:text-raspberry whitespace-nowrap shrink-0"
            >
              See advertising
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
                        ? 'flex h-full flex-col border-2 border-raspberry bg-ivory p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                        : 'flex h-full flex-col border border-line bg-ivory p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]'
                    }
                  >
                    <div className="flex items-baseline justify-between gap-2">
                      <h3 className="font-display text-2xl font-semibold text-ink">{pkg.name}</h3>
                      {highlighted && (
                        <span className="text-xs font-semibold uppercase tracking-[0.08em] text-raspberry">
                          Popular
                        </span>
                      )}
                    </div>
                    <p className="mt-4 font-mono text-3xl font-semibold text-raspberry tabular-nums leading-none">
                      {formatUGX(pkg.monthly_price)}
                    </p>
                    <p className="mt-1.5 text-xs text-muted">per month · Ugandan Shillings</p>
                    <p className="mt-4 text-sm leading-relaxed text-muted">{pkg.description}</p>
                    <ul className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm text-ink">
                      {pkg.benefits.map((b) => (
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

      {/* 7. #enquiry — 06 / Kabale is the starting point */}
      <section id="enquiry" className="border-t border-line bg-ivory py-[72px] lg:py-[104px]">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <Reveal>
              <p className="font-mono text-xs font-medium text-raspberry">
                06 / Kabale is the starting point
              </p>
              <h2 className="mt-3 font-display text-[clamp(2rem,3.4vw,3.1rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                Tell us what you&apos;re looking for
              </h2>
              <p className="mt-4 max-w-[470px] text-[15px] leading-relaxed text-muted">
                Looking for a supplier, interested in listing your business, or curious about Kigezi AI? Send a short enquiry and we can continue the conversation.
              </p>
            </Reveal>

            <Reveal delay={0.08} className="border-t border-line">
              <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                <span className="text-muted">Based in</span>
                <span className="font-semibold text-ink text-right">{contact.address}</span>
              </div>
              {contact.phone && (
                <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                  <span className="text-muted">Call</span>
                  <a href={`tel:${contact.phone}`} className="editorial-link font-mono font-bold text-raspberry tabular-nums">
                    {contact.phone}
                  </a>
                </div>
              )}
              {waLink && (
                <div className="flex items-center justify-between gap-4 border-b border-line py-4 text-sm">
                  <span className="text-muted">WhatsApp</span>
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="editorial-link font-bold text-raspberry"
                  >
                    Start a chat
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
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
                  href="/ask-kigezi"
                  className="editorial-link text-sm font-semibold text-ink hover:text-raspberry"
                >
                  Open Kigezi AI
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
