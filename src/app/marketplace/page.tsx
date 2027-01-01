import type { Metadata } from 'next';
import { getCategories, getLocations, getProducts } from '@/lib/services/marketplace';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { MarketplaceExplorer } from '@/components/marketplace/MarketplaceExplorer';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Agricultural Marketplace',
  description:
    'Search fresh Irish potatoes, beans, maize, wheat, tomatoes, cabbages, avocados, bananas, honey, milk, and coffee across Kabale and Kigezi.',
};

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const sp = await searchParams;
  const search = typeof sp.search === 'string' ? sp.search : '';
  const category = typeof sp.category === 'string' ? sp.category : 'all';
  const district = typeof sp.district === 'string' ? sp.district : 'all';
  const sort =
    sp.sort === 'price_asc' || sp.sort === 'price_desc' ? sp.sort : 'newest';
  const availability = sp.availability === 'all' ? 'all' : 'available';
  const page = Math.max(1, Number(sp.page) || 1);

  const [productsData, categoriesData, locationsData] = await Promise.all([
    getProducts({ search, category, district, sort, availability, page, pageSize: 9 }),
    getCategories(),
    getLocations(),
  ]);

  return (
    <div>
      <DemoBanner source={productsData.source} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Kigezi Agricultural Marketplace
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Explore fresh produce listings priced in Ugandan Shillings (UGX) across Kabale District and neighboring Kigezi markets.
          </p>
        </div>

        <MarketplaceExplorer
          initialData={productsData}
          categories={categoriesData.items}
          locations={locationsData.items}
          initialFilters={{ search, category, district, sort, availability }}
        />
      </div>
    </div>
  );
}
