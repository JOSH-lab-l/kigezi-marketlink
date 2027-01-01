'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  ArrowRight,
  Bed,
  Building2,
  Compass,
  Hotel,
  Package,
  Search,
  Sprout,
  Store,
  Truck,
  Utensils,
  X,
} from 'lucide-react';
import type { Business, BusinessCategory, LocationItem } from '@/types/database';
import { BUSINESS_CATEGORY_LABELS, cn } from '@/lib/utils/format';
import { BusinessCard } from '@/components/businesses/BusinessCard';
import { BusinessCardSkeleton } from '@/components/ui/Skeleton';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';

interface BusinessExplorerProps {
  businesses: Business[];
  locations: LocationItem[];
  source: 'supabase' | 'demo';
  initialFilters: {
    search: string;
    category: string;
    district: string;
  };
}

const CATEGORIES = Object.keys(BUSINESS_CATEGORY_LABELS) as BusinessCategory[];

const CATEGORY_ICONS: Record<BusinessCategory, React.ComponentType<{ className?: string }>> = {
  agricultural_supplier: Sprout,
  grocery_shop: Store,
  restaurant: Utensils,
  hotel: Hotel,
  guest_house: Bed,
  tour_operator: Compass,
  transport: Truck,
  agricultural_inputs: Package,
  other: Building2,
};

export function BusinessExplorer({
  businesses,
  locations,
  source,
  initialFilters,
}: BusinessExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const [isPending, startTransition] = useTransition();
  const [searchText, setSearchText] = useState(initialFilters.search);
  const districts = Array.from(new Set(locations.map((l) => l.district))).sort();

  useEffect(() => {
    setSearchText(initialFilters.search);
  }, [initialFilters.search]);

  const hasActiveFilters =
    Boolean(initialFilters.search) ||
    initialFilters.category !== 'all' ||
    initialFilters.district !== 'all';

  function updateQuery(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === 'all') next.delete(k);
      else next.set(k, v);
    }
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/businesses?${qs}` : '/businesses');
    });
  }

  function resetAll() {
    setSearchText('');
    startTransition(() => {
      router.push('/businesses');
    });
  }

  return (
    <div className="space-y-10">
      <div className="border-y border-line bg-cream/65 p-5 sm:p-6 space-y-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateQuery({ search: searchText.trim() || null });
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search hotels, restaurants, agro-input dealers, transport..."
              aria-label="Search local businesses"
              className="h-12 w-full rounded-none border border-line-strong bg-ivory pl-10 pr-10 text-sm text-ink placeholder:text-muted/85 transition-colors focus:border-raspberry focus:bg-white focus:outline-none focus:ring-2 focus:ring-raspberry/15"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  if (initialFilters.search) updateQuery({ search: null });
                }}
                aria-label="Clear business search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-raspberry-deep cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>

          <Select
            value={initialFilters.district}
            onChange={(e) => updateQuery({ district: e.target.value })}
            aria-label="Filter businesses by district"
            className="h-12 sm:w-56"
          >
            <option value="all">All Kigezi Districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>

          <Button type="submit" variant="primary" size="lg" loading={isPending} className="h-12 px-8">
            Search
          </Button>
        </form>

        <div
          role="tablist"
          aria-label="Business categories"
          className="flex gap-1.5 overflow-x-auto border-t border-line pt-4 pb-1 -mx-1 px-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={initialFilters.category === 'all'}
            onClick={() => updateQuery({ category: 'all' })}
            className={cn(
              'inline-flex h-9 items-center rounded-none px-3.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
              initialFilters.category === 'all'
                ? 'bg-raspberry text-white'
                : 'border border-line bg-ivory text-ink hover:border-raspberry hover:text-raspberry'
            )}
          >
            All Businesses
          </button>
          {CATEGORIES.map((cat) => {
            const active = initialFilters.category === cat;
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateQuery({ category: cat })}
                className={cn(
                  'inline-flex h-9 items-center rounded-none px-3.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
                  active
                    ? 'bg-raspberry text-white'
                    : 'border border-line bg-ivory text-ink hover:border-raspberry hover:text-raspberry'
                )}
              >
                {BUSINESS_CATEGORY_LABELS[cat]}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p className="tabular-nums">
          {isPending
            ? 'Updating directory…'
            : `${businesses.length} business${businesses.length === 1 ? '' : 'es'} found`}
          {source === 'demo' ? ' · Demonstration directory records' : ''}
        </p>
        {hasActiveFilters && (
          <button
            type="button"
            onClick={resetAll}
            className="editorial-link text-xs font-semibold text-raspberry hover:text-raspberry-deep cursor-pointer"
          >
            Reset filters
          </button>
        )}
      </div>

      {isPending ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <BusinessCardSkeleton key={i} />
          ))}
        </div>
      ) : businesses.length === 0 ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="border border-line bg-stone/65 px-6 py-14 sm:px-10"
        >
          <div className="mx-auto max-w-2xl text-center">
            <span className="mx-auto inline-flex h-12 w-12 items-center justify-center border border-line bg-ivory text-raspberry">
              <Building2 className="h-6 w-6" aria-hidden="true" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
              {hasActiveFilters
                ? 'No matching businesses found'
                : 'Be among the first Kigezi businesses listed'}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              {hasActiveFilters
                ? 'Try clearing your search query, choosing another district, or browsing all enterprise categories.'
                : 'The live directory supports local farms, suppliers, shops, hospitality, tour operators, and transport providers across Kigezi.'}
            </p>
          </div>

          {!hasActiveFilters && (
            <div className="mx-auto mt-8 grid max-w-4xl gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
              {CATEGORIES.map((cat) => {
                const Icon = CATEGORY_ICONS[cat];
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => updateQuery({ category: cat })}
                    className="flex items-center gap-3 border border-line bg-ivory px-4 py-3.5 text-left text-sm font-medium text-ink transition-all duration-200 hover:-translate-y-0.5 hover:border-raspberry hover:text-raspberry cursor-pointer"
                  >
                    <Icon className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                    <span className="truncate">{BUSINESS_CATEGORY_LABELS[cat]}</span>
                  </button>
                );
              })}
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            {hasActiveFilters ? (
              <Button type="button" variant="primary" size="md" onClick={resetAll}>
                View all businesses
              </Button>
            ) : (
              <>
                <Link
                  href="/dashboard/business"
                  className={buttonClasses({ variant: 'primary', size: 'md' })}
                >
                  Register your business
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/marketplace"
                  className={buttonClasses({ variant: 'outline', size: 'md' })}
                >
                  Explore marketplace
                </Link>
              </>
            )}
          </div>
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${initialFilters.category}-${initialFilters.district}-${initialFilters.search}`}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {businesses.map((biz) => (
              <BusinessCard key={biz.id} business={biz} />
            ))}
          </motion.div>
        </AnimatePresence>
      )}
    </div>
  );
}
