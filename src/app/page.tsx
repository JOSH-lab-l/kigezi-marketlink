import Link from 'next/link';
import { ArrowRight, Search } from 'lucide-react';
import {
  getAdvertisingPackages,
  getBusinesses,
  getCategories,
  getProducts,
} from '@/lib/services/marketplace';
import { formatUGX } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { BusinessCard } from '@/components/businesses/BusinessCard';
import { SafeImage } from '@/components/ui/SafeImage';

export const dynamic = 'force-dynamic';

export default async function HomePage() {
  const [featuredRes, categoriesRes, businessesRes, packagesRes] = await Promise.all([
    getProducts({ featuredOnly: true, pageSize: 6 }),
    getCategories(),
    getBusinesses(),
    getAdvertisingPackages(),
  ]);

  const source = featuredRes.source;

  return (
    <div>
      <DemoBanner source={source} />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-line bg-cream/55">
        <div className="mx-auto grid max-w-7xl items-stretch gap-8 px-4 py-12 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8 lg:py-16">
          <div className="flex flex-col justify-center lg:col-span-6">
            <p className="text-sm font-semibold text-forest">
              Kabale District · Greater Kigezi Region, Uganda
            </p>
            <h1 className="mt-3 font-display text-4xl font-bold leading-[1.08] tracking-tight text-ink sm:text-5xl">
              Your Trusted Digital Marketplace in Kigezi.
            </h1>
            <p className="mt-4 max-w-xl text-base leading-relaxed text-muted sm:text-lg">
              Discover fresh agricultural produce, connect with trusted local suppliers and explore businesses across Kabale and the greater Kigezi region.
            </p>

            <form
              action="/marketplace"
              method="GET"
              className="mt-7 flex flex-col gap-2.5 sm:flex-row"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="search"
                  name="search"
                  placeholder="Search Irish potatoes, beans, honey, tomatoes..."
                  aria-label="Search Kigezi MarketLink produce"
                  className="h-12 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-forest focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="h-12 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-deep whitespace-nowrap shrink-0"
              >
                Find Products
              </button>
            </form>

            <div className="mt-5 flex flex-wrap items-center gap-6 text-sm">
              <Link
                href="/dashboard/seller"
                className="inline-flex items-center gap-1.5 font-semibold text-forest hover:underline underline-offset-4"
              >
                Sell Your Products
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/ask-kigezi"
                className="font-medium text-muted hover:text-forest"
              >
                Ask Kigezi AI
              </Link>
              <Link
                href="/businesses"
                className="font-medium text-muted hover:text-forest"
              >
                Explore Directory
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-line bg-forest/10 lg:h-full lg:aspect-auto">
              <SafeImage
                src="/images/hero-kigezi-highlands.jpg"
                alt="Terraced green hillsides and smallholder farms in Kabale District, Kigezi highlands of Uganda at golden hour"
                priority
                className="h-full w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-5 text-white">
                <p className="text-sm font-medium">
                  Connecting Kigezi Businesses to Customers Through AI.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED AGRICULTURAL PRODUCE */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              Featured Agricultural Produce
            </h2>
            <p className="mt-1.5 text-sm text-muted">
              Prices in Ugandan Shillings (UGX). {source === 'demo' ? 'Showing clearly labelled demo listings.' : 'Showing approved active listings.'}
            </p>
          </div>
          <Link
            href="/marketplace"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 whitespace-nowrap shrink-0"
          >
            View all produce
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {featuredRes.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      </section>

      {/* POPULAR CATEGORIES */}
      <section className="border-y border-line bg-cream/40">
        <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
            Browse by Produce Category
          </h2>
          <div className="mt-6 grid gap-3 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4">
            {categoriesRes.items.map((cat) => (
              <Link
                key={cat.id}
                href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                className="group flex flex-col justify-between rounded-xl border border-line bg-white p-4 transition-colors hover:border-forest"
              >
                <span className="font-display text-base font-semibold text-ink group-hover:text-forest">
                  {cat.name}
                </span>
                <span className="mt-1 text-xs text-muted line-clamp-2">{cat.description}</span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS & BENEFITS */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid gap-12 lg:grid-cols-12">
          <div className="lg:col-span-5">
            <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
              How Kigezi MarketLink Works
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-muted">
              Built for real agricultural trade across Kabale, Rubanda, Rukiga, Kisoro, Kanungu, and Rukungiri.
            </p>
            <div className="mt-6 space-y-5">
              <div>
                <p className="font-display text-base font-semibold text-forest">
                  01. Farmers and suppliers list harvests
                </p>
                <p className="mt-1 text-sm text-muted">
                  Publish produce with UGX pricing, stock quantity, unit size, and Kabale or Kigezi location. Listings undergo moderation before appearing publicly.
                </p>
              </div>
              <div>
                <p className="font-display text-base font-semibold text-forest">
                  02. Buyers search or ask Kigezi AI
                </p>
                <p className="mt-1 text-sm text-muted">
                  Filter by category, district, and price—or ask Kigezi AI for bulk bags, fresh crates, or local suppliers near town.
                </p>
              </div>
              <div>
                <p className="font-display text-base font-semibold text-forest">
                  03. Place purchase requests securely
                </p>
                <p className="mt-1 text-sm text-muted">
                  Atomic inventory validation prevents overselling. Initial payments are arranged directly between buyer and seller while Mobile Money integration is prepared.
                </p>
              </div>
            </div>
          </div>

          {/* KIGEZI AI SPOTLIGHT */}
          <div className="lg:col-span-7">
            <div className="grid h-full items-center gap-6 rounded-2xl border border-line bg-cream p-6 sm:grid-cols-12 sm:p-8">
              <div className="sm:col-span-5">
                <img
                  src="/illustrations/kigezi-ai-mascot.jpg"
                  alt="Kigezi AI friendly smiling sprout mascot holding fresh vegetables"
                  className="mx-auto aspect-square w-full max-w-[240px] rounded-xl object-cover"
                />
              </div>
              <div className="space-y-3 sm:col-span-7">
                <p className="text-xs font-semibold text-forest">Grounded Marketplace Assistant</p>
                <h3 className="font-display text-2xl font-bold text-ink">
                  Meet Kigezi AI
                </h3>
                <p className="text-sm leading-relaxed text-muted">
                  Ask natural questions like &ldquo;Where can I buy 10 bags of Irish potatoes in Kabale?&rdquo; or &ldquo;Which suppliers have fresh tomatoes?&rdquo; Kigezi AI only cites actual marketplace records—never invented sellers or prices.
                </p>
                <div className="pt-2">
                  <Link
                    href="/ask-kigezi"
                    className="inline-flex h-11 items-center gap-2 rounded-lg bg-forest px-5 text-sm font-semibold text-white transition-colors hover:bg-forest-deep"
                  >
                    Ask Kigezi AI
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURED LOCAL BUSINESSES */}
      <section className="border-t border-line bg-white">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Local Business Directory
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Agricultural suppliers, input dealers, hotels, restaurants, guest houses, and transport across Kigezi.
              </p>
            </div>
            <Link
              href="/businesses"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-forest hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Explore directory
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {businessesRes.items.slice(0, 4).map((biz) => (
              <BusinessCard key={biz.id} business={biz} />
            ))}
          </div>
        </div>
      </section>

      {/* ADVERTISING PACKAGES PREVIEW */}
      <section className="border-t border-line bg-cream/45">
        <div className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <h2 className="font-display text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                Promote Your Kigezi Business
              </h2>
              <p className="mt-1.5 text-sm text-muted">
                Transparent monthly packages in UGX. Every campaign goes through admin review before going live.
              </p>
            </div>
            <Link
              href="/advertising"
              className="text-sm font-semibold text-forest hover:underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              View full details
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {packagesRes.items.map((pkg) => (
              <div
                key={pkg.id}
                className={
                  pkg.code === 'standard'
                    ? 'flex flex-col rounded-xl border border-forest bg-white p-6'
                    : 'flex flex-col rounded-xl border border-line bg-white p-6'
                }
              >
                <p className="font-display text-lg font-semibold text-ink">{pkg.name}</p>
                <p className="mt-2 font-mono text-2xl font-semibold text-forest tabular-nums">
                  {formatUGX(pkg.monthly_price)}
                  <span className="font-sans text-sm font-normal text-muted"> / month</span>
                </p>
                <p className="mt-2 text-sm text-muted">{pkg.description}</p>
                <ul className="mt-4 space-y-2 border-t border-line pt-4 text-sm text-ink">
                  {pkg.benefits.map((b) => (
                    <li key={b}>• {b}</li>
                  ))}
                </ul>
                <Link
                  href="/advertising#apply"
                  className="mt-auto pt-6 inline-flex h-10 items-center justify-center rounded-lg border border-forest text-sm font-semibold text-forest transition-colors hover:bg-forest hover:text-white"
                >
                  Apply for {pkg.name}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-2xl bg-forest px-6 py-12 text-center text-white sm:px-12">
          <h2 className="mx-auto max-w-2xl font-display text-2xl font-bold sm:text-3xl">
            Ready to buy or sell across Kabale and greater Kigezi?
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/85 sm:text-base">
            Create one account to browse produce, save favourites, manage farmer listings, or promote your local business.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/auth/register"
              className="inline-flex h-11 items-center justify-center rounded-lg bg-gold px-6 text-sm font-semibold text-ink transition-colors hover:bg-gold/90"
            >
              Create Account
            </Link>
            <Link
              href="/contact"
              className="inline-flex h-11 items-center justify-center rounded-lg border border-white/40 px-6 text-sm font-semibold text-white transition-colors hover:bg-white/10"
            >
              Contact Team
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
