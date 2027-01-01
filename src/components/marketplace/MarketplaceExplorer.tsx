'use client';

import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { useEffect, useState, useTransition } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowRight, ChevronLeft, ChevronRight, Search, SlidersHorizontal, Sprout, X } from 'lucide-react';
import type { LocationItem, PaginatedResult, Product, ProductCategory } from '@/types/database';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { ProductCardSkeleton } from '@/components/ui/Skeleton';
import { Button, buttonClasses } from '@/components/ui/Button';
import { Select } from '@/components/ui/Input';
import { cn } from '@/lib/utils/format';

interface MarketplaceExplorerProps {
  initialData: PaginatedResult<Product>;
  categories: ProductCategory[];
  categoryCounts: Record<string, number>;
  totalAvailable: number;
  locations: LocationItem[];
  initialFilters: {
    search: string;
    category: string;
    district: string;
    sort: string;
    availability: string;
  };
}

export function MarketplaceExplorer({
  initialData,
  categories,
  categoryCounts,
  totalAvailable,
  locations,
  initialFilters,
}: MarketplaceExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const prefersReduced = useReducedMotion();
  const [isPending, startTransition] = useTransition();
  const [searchText, setSearchText] = useState(initialFilters.search);

  useEffect(() => {
    setSearchText(initialFilters.search);
  }, [initialFilters.search]);

  const uniqueDistricts = Array.from(new Set(locations.map((l) => l.district))).sort();
  const hasActiveFilters =
    Boolean(initialFilters.search) ||
    initialFilters.category !== 'all' ||
    initialFilters.district !== 'all' ||
    initialFilters.availability !== 'available' ||
    initialFilters.sort !== 'newest';

  function updateQuery(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || (k !== 'availability' && v === 'all')) {
        next.delete(k);
      } else if (k === 'availability' && v === 'available') {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    if (!('page' in patch)) {
      next.delete('page');
    }
    const qs = next.toString();
    startTransition(() => {
      router.push(qs ? `/marketplace?${qs}` : '/marketplace');
    });
  }

  function resetAll() {
    setSearchText('');
    startTransition(() => {
      router.push('/marketplace');
    });
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({ search: searchText.trim() || null });
  }

  const catalogEmptyWithoutFilters =
    initialData.items.length === 0 && !hasActiveFilters && totalAvailable === 0;

  return (
    <div className="space-y-10">
      {/* Sharp architectural filter bar matching Durable reference */}
      <div className="border-y border-line bg-cream/65 p-5 sm:p-6 space-y-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search
              className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search Irish potatoes, climbing beans, honey, tomatoes..."
              aria-label="Search marketplace products"
              className="h-12 w-full rounded-none border border-line-strong bg-ivory pl-10 pr-10 text-sm text-ink placeholder:text-muted/85 transition-colors focus:border-raspberry focus:bg-white focus:outline-none focus:ring-2 focus:ring-raspberry/15"
            />
            {searchText && (
              <button
                type="button"
                onClick={() => {
                  setSearchText('');
                  if (initialFilters.search) updateQuery({ search: null });
                }}
                aria-label="Clear search"
                className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-muted hover:text-raspberry-deep cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
          <Button type="submit" variant="primary" size="lg" loading={isPending} className="h-12 px-8">
            Search
          </Button>
        </form>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-[0.08em] text-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" aria-hidden="true" />
            Filter
          </span>

          <Select
            value={initialFilters.district}
            onChange={(e) => updateQuery({ district: e.target.value })}
            aria-label="Filter by district"
            className="h-10 w-auto min-w-[170px] px-3 text-xs sm:text-sm"
          >
            <option value="all">All Kigezi Districts</option>
            {uniqueDistricts.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </Select>

          <Select
            value={initialFilters.sort}
            onChange={(e) => updateQuery({ sort: e.target.value })}
            aria-label="Sort products"
            className="h-10 w-auto min-w-[170px] px-3 text-xs sm:text-sm"
          >
            <option value="newest">Newest listings</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </Select>

          <Select
            value={initialFilters.availability}
            onChange={(e) => updateQuery({ availability: e.target.value })}
            aria-label="Filter by availability"
            className="h-10 w-auto min-w-[170px] px-3 text-xs sm:text-sm"
          >
            <option value="available">Available now</option>
            <option value="all">Include out of stock</option>
          </Select>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetAll}
              className="editorial-link ml-auto text-xs font-semibold text-raspberry hover:text-raspberry-deep whitespace-nowrap shrink-0 cursor-pointer"
            >
              Reset filters
            </button>
          )}
        </div>

        {/* Category segmented navigation with real Supabase counts */}
        <div
          role="tablist"
          aria-label="Product categories"
          className="flex gap-1.5 overflow-x-auto border-t border-line pt-4 pb-1 -mx-1 px-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={initialFilters.category === 'all'}
            onClick={() => updateQuery({ category: 'all' })}
            className={cn(
              'inline-flex h-9 items-center gap-2 rounded-none px-3.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
              initialFilters.category === 'all'
                ? 'bg-raspberry text-white'
                : 'border border-line bg-ivory text-ink hover:border-raspberry hover:text-raspberry'
            )}
          >
            <span>All Categories</span>
            <span
              className={cn(
                'font-mono text-[11px] tabular-nums',
                initialFilters.category === 'all' ? 'text-white/80' : 'text-muted'
              )}
            >
              {totalAvailable}
            </span>
          </button>
          {categories.map((cat) => {
            const active = initialFilters.category === cat.slug;
            const count = categoryCounts[cat.slug] ?? 0;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateQuery({ category: cat.slug })}
                className={cn(
                  'inline-flex h-9 items-center gap-2 rounded-none px-3.5 text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer',
                  active
                    ? 'bg-raspberry text-white'
                    : 'border border-line bg-ivory text-ink hover:border-raspberry hover:text-raspberry'
                )}
              >
                <span>{cat.name}</span>
                <span
                  className={cn(
                    'font-mono text-[11px] tabular-nums',
                    active ? 'text-white/80' : 'text-muted'
                  )}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Results count */}
      <div className="flex flex-wrap items-center justify-between gap-2 text-sm text-muted">
        <p className="tabular-nums">
          {isPending
            ? 'Updating results…'
            : `Showing ${initialData.items.length} of ${initialData.total} listing${
                initialData.total === 1 ? '' : 's'
              }`}
          {initialData.source === 'demo' ? ' · Demonstration catalog' : ''}
        </p>
        {initialFilters.search && (
          <p className="text-xs text-ink">
            Search query: <span className="font-semibold">&ldquo;{initialFilters.search}&rdquo;</span>
          </p>
        )}
      </div>

      {/* Grid / Loading / Empty state */}
      {isPending ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <ProductCardSkeleton key={i} />
          ))}
        </div>
      ) : initialData.items.length === 0 ? (
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.28 }}
          className="border border-line bg-stone/65 px-6 py-16 text-center"
        >
          <span className="mx-auto inline-flex h-12 w-12 items-center justify-center bg-ivory border border-line text-raspberry">
            <Sprout className="h-6 w-6" aria-hidden="true" />
          </span>
          <h2 className="mt-5 font-display text-2xl font-medium tracking-[-0.02em] text-ink sm:text-3xl">
            {catalogEmptyWithoutFilters
              ? 'No approved produce listings published yet'
              : 'No matching produce found'}
          </h2>
          <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
            {catalogEmptyWithoutFilters
              ? 'The live marketplace is connected and ready for Kigezi farmers, wholesalers, and suppliers to list their first harvests in UGX.'
              : 'Try broadening your search terms, switching districts, or resetting the active filters to view all available listings.'}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            {catalogEmptyWithoutFilters ? (
              <>
                <Link
                  href="/dashboard/seller"
                  className={buttonClasses({ variant: 'primary', size: 'md' })}
                >
                  List your produce
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <Link
                  href="/businesses"
                  className={buttonClasses({ variant: 'outline', size: 'md' })}
                >
                  Explore businesses
                </Link>
              </>
            ) : (
              <Button type="button" variant="primary" size="md" onClick={resetAll}>
                Browse all produce
              </Button>
            )}
          </div>
        </motion.div>
      ) : (
        <AnimatePresence mode="wait">
          <motion.div
            key={`${initialFilters.category}-${initialFilters.district}-${initialFilters.sort}-${initialFilters.availability}-${initialFilters.search}-${initialData.page}`}
            initial={prefersReduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={prefersReduced ? undefined : { opacity: 0 }}
            transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
            className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3"
          >
            {initialData.items.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </motion.div>
        </AnimatePresence>
      )}

      {initialData.totalPages > 1 && (
        <nav
          aria-label="Marketplace pagination"
          className="flex items-center justify-center gap-3 border-t border-line pt-8"
        >
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={initialData.page <= 1 || isPending}
            onClick={() => updateQuery({ page: String(initialData.page - 1) })}
          >
            <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            Previous
          </Button>
          <span className="px-4 text-sm text-muted tabular-nums">
            Page <strong className="text-ink">{initialData.page}</strong> of{' '}
            <strong className="text-ink">{initialData.totalPages}</strong>
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={initialData.page >= initialData.totalPages || isPending}
            onClick={() => updateQuery({ page: String(initialData.page + 1) })}
          >
            Next
            <ChevronRight className="h-4 w-4" aria-hidden="true" />
          </Button>
        </nav>
      )}
    </div>
  );
}
