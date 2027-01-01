import type { Metadata } from 'next';
import Link from 'next/link';
import { getBusinesses, getLocations } from '@/lib/services/marketplace';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { BusinessExplorer } from '@/components/businesses/BusinessExplorer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Business Directory',
  description:
    'Search agricultural suppliers, input dealers, grocery shops, restaurants, hotels, guest houses, tour operators, and transport businesses in Kigezi.',
};

export default async function BusinessesPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = typeof sp.search === 'string' ? sp.search : '';
  const category = typeof sp.category === 'string' ? sp.category : 'all';
  const district = typeof sp.district === 'string' ? sp.district : 'all';

  const [{ items, source }, { items: locations }] = await Promise.all([
    getBusinesses({ search, category, district }),
    getLocations(),
  ]);

  return (
    <div>
      <DemoBanner source={source} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8 flex flex-col items-start justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
              Kigezi Business Directory
            </h1>
            <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
              Connect with local enterprises across Kabale District and greater Kigezi. Verification badges appear only after administrator confirmation.
            </p>
          </div>
          <Link
            href="/dashboard/business"
            className="inline-flex h-10 items-center justify-center rounded-lg bg-forest px-5 text-sm font-semibold text-white hover:bg-forest-deep whitespace-nowrap shrink-0"
          >
            Register Business
          </Link>
        </div>

        <BusinessExplorer
          businesses={items}
          locations={locations}
          source={source}
          initialFilters={{ search, category, district }}
        />
      </div>
    </div>
  );
}
