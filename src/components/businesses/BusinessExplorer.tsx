'use client';

import { useRouter, useSearchParams } from 'next/navigation';
import { useState } from 'react';
import { Search } from 'lucide-react';
import type { Business, BusinessCategory, LocationItem } from '@/types/database';
import { BUSINESS_CATEGORY_LABELS, cn } from '@/lib/utils/format';
import { BusinessCard } from '@/components/businesses/BusinessCard';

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

export function BusinessExplorer({
  businesses,
  locations,
  source,
  initialFilters,
}: BusinessExplorerProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [searchText, setSearchText] = useState(initialFilters.search);
  const districts = Array.from(new Set(locations.map((l) => l.district))).sort();

  function updateQuery(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [k, v] of Object.entries(patch)) {
      if (!v || v === 'all') next.delete(k);
      else next.set(k, v);
    }
    router.push(`/businesses?${next.toString()}`);
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 rounded-xl border border-line bg-cream/50 p-4 sm:p-5">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            updateQuery({ search: searchText.trim() || null });
          }}
          className="flex flex-col gap-3 sm:flex-row"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
            <input
              type="search"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              placeholder="Search hotels, restaurants, agro-input dealers, transport..."
              aria-label="Search local businesses"
              className="h-11 w-full rounded-lg border border-line bg-white pl-10 pr-4 text-sm text-ink placeholder:text-muted focus:border-forest focus:outline-none"
            />
          </div>
          <select
            value={initialFilters.district}
            onChange={(e) => updateQuery({ district: e.target.value })}
            aria-label="Filter businesses by district"
            className="h-11 rounded-lg border border-line bg-white px-3 text-sm text-ink focus:border-forest focus:outline-none"
          >
            <option value="all">All Districts</option>
            {districts.map((d) => (
              <option key={d} value={d}>{d}</option>
            ))}
          </select>
          <button
            type="submit"
            className="h-11 rounded-lg bg-forest px-6 text-sm font-semibold text-white hover:bg-forest-deep whitespace-nowrap shrink-0"
          >
            Search
          </button>
        </form>

        <div className="flex flex-wrap gap-1.5 border-t border-line pt-3">
          <button
            type="button"
            onClick={() => updateQuery({ category: 'all' })}
            className={cn(
              'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
              initialFilters.category === 'all'
                ? 'bg-forest text-white'
                : 'bg-white text-muted border border-line hover:text-forest'
            )}
          >
            All Businesses
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => updateQuery({ category: cat })}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0',
                initialFilters.category === cat
                  ? 'bg-forest text-white'
                  : 'bg-white text-muted border border-line hover:text-forest'
              )}
            >
              {BUSINESS_CATEGORY_LABELS[cat]}
            </button>
          ))}
        </div>
      </div>

      <p className="text-sm text-muted tabular-nums">
        {businesses.length} business{businesses.length === 1 ? '' : 'es'} found
        {source === 'demo' ? ' · Demonstration directory records' : ''}
      </p>

      {businesses.length === 0 ? (
        <div className="rounded-xl border border-line bg-cream/40 px-6 py-16 text-center">
          <h2 className="font-display text-xl font-semibold text-ink">No matching businesses found</h2>
          <p className="mt-2 text-sm text-muted">
            Adjust your search query or explore all registered categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchText('');
              router.push('/businesses');
            }}
            className="mt-5 rounded-lg bg-forest px-5 py-2.5 text-sm font-semibold text-white hover:bg-forest-deep"
          >
            View all businesses
          </button>
        </div>
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {businesses.map((biz) => (
            <BusinessCard key={biz.id} business={biz} />
          ))}
        </div>
      )}
    </div>
  );
}
