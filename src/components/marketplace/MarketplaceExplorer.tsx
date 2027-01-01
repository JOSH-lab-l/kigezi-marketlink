'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Search, SlidersHorizontal } from 'lucide-react';
import type { LocationItem, PaginatedResult, Product, ProductCategory } from '@/types/database';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { cn } from '@/lib/utils/format';

interface MarketplaceExplorerProps {
  initialData: PaginatedResult<Product>;
  categories: ProductCategory[];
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
  locations,
  initialFilters,
}: MarketplaceExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchText, setSearchText] = useState(initialFilters.search);

  const uniqueDistricts = Array.from(new Set(locations.map((l) => l.district))).sort();

  function updateQuery(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === 'all') {
        next.delete(k);
      } else {
        next.set(k, v);
      }
    }
    if (!('page' in patch)) {
      next.delete('page');
    }
    router.push(`/marketplace?${next.toString()}`);
  }

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    updateQuery({ search: searchText.trim() || null });
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-cream/50 p-4 sm:p-5">
        <form onSubmit={handleSearchSubmit} className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search Irish potatoes, climbing beans, honey, tomatoes..."
              aria-label="Search marketplace products"
              className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-forest focus:outline-none"
            />
          </div>
          <button
            type="submit"
            className="h-11 rounded-lg bg-forest px-6 text-sm font-semibold text-white transition-colors hover:bg-forest-deep whitespace-nowrap shrink-0"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap items-center gap-3 text-sm">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-muted">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filter:
          </span>

          <select
            value={initialFilters.district}
            onChange={(e) => updateQuery({ district: e.target.value })}
            aria-label="Filter by district"
            className="h-9 rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-forest focus:outline-none"
          >
            <option value="all">All Kigezi Districts</option>
            {uniqueDistricts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>

          <select
            value={initialFilters.sort}
            onChange={(e) => updateQuery({ sort: e.target.value })}
            aria-label="Sort products"
            className="h-9 rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-forest focus:outline-none"
          >
            <option value="newest">Newest listings</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <select
            value={initialFilters.availability}
            onChange={(e) => updateQuery({ availability: e.target.value })}
            aria-label="Filter by availability"
            className="h-9 rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-forest focus:outline-none"
          >
            <option value="available">Available now</option>
            <option value="all">Include out of stock</option>
          </select>

          {(initialFilters.search || initialFilters.category !== 'all' || initialFilters.district !== 'all') && (
            <button
              type="button"
              onClick={() => {
                setSearchText('');
                router.push('/marketplace');
              }}
              className="text-xs font-medium text-forest underline underline-offset-4 hover:text-forest-deep"
            >
              Reset filters
            </button>
          )}
        </div>

        <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
          <button
            type="button"
            onClick={() => updateQuery({ category: 'all' })}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
              initialFilters.category === 'all'
                ? 'bg-forest text-white'
                : 'bg-white text-muted hover:text-forest border border-line'
            )}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => updateQuery({ category: cat.slug })}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                initialFilters.category === cat.slug
                  ? 'bg-forest text-white'
                  : 'bg-white text-muted hover:text-forest border border-line'
              )}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-center justify-between text-sm text-muted">
        <p className="tabular-nums">
          Showing {initialData.items.length} of {initialData.total} listing{initialData.total === 1 ? '' : 's'}
          {initialData.source === 'demo' ? ' · Demonstration catalog' : ''}
        </p>
      </div>

      {initialData.items.length === 0 ? (
        <div className="rounded-xl border border-line bg-cream/40 px-6 py-16 text-center">
          <h2 className="font-display text-xl font-semibold text-ink">No matching products found</h2>
          <p className="mt-2 text-sm text-muted">
            Try clearing one of your filters or searching with a broader produce name.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              router.push('/marketplace');
            }}
            className="mt-5 rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
          >
            Browse all produce
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {initialData.items.map((product) => (
            <ProductCard key={product.id} product={product} />
          ))}
        </div>
      )}

      {initialData.totalPages > 1 && (
        <nav aria-label="Pagination" className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={initialData.page <= 1}
            onClick={() => updateQuery({ page: String(initialData.page - 1) })}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink disabled:opacity-40 hover:bg-cream"
          >
            Previous
          </button>
          <span className="px-3 text-sm text-muted tabular-nums">
            Page {initialData.page} of {initialData.totalPages}
          </span>
          <button
            type="button"
            disabled={initialData.page >= initialData.totalPages}
            onClick={() => updateQuery({ page: String(initialData.page + 1) })}
            className="rounded-lg border border-line px-4 py-2 text-sm font-medium text-ink disabled:opacity-40 hover:bg-cream"
          >
            Next
          </button>
        </nav>
      )}
    </div>
  );
}
