import type { Metadata } from 'next';
import { getAdvertisingPackages } from '@/lib/services/marketplace';
import { formatUGX } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { CampaignApplicationForm } from '@/components/advertising/CampaignApplicationForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Advertising Packages',
  description:
    'Promote your farm, shop, hotel, restaurant, or agro-input business across Kabale and greater Kigezi starting from UGX 10,000 per month.',
};

export default async function AdvertisingPage() {
  const { items: packages, source } = await getAdvertisingPackages();

  return (
    <div>
      <DemoBanner source={source} />
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Business Advertising Packages
          </h1>
          <p className="mt-3 text-base leading-relaxed text-muted">
            Reach produce buyers, wholesalers, restaurants, hotels, and visitors across Kabale District and the greater Kigezi region with clear monthly UGX pricing.
          </p>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {packages.map((pkg) => (
            <div
              key={pkg.id}
              className={
                pkg.code === 'standard'
                  ? 'flex flex-col rounded-xl border border-forest bg-cream/40 p-6'
                  : 'flex flex-col rounded-xl border border-line bg-white p-6'
              }
            >
              <h2 className="font-display text-xl font-bold text-ink">{pkg.name}</h2>
              <p className="mt-2 font-mono text-3xl font-semibold text-forest tabular-nums">
                {formatUGX(pkg.monthly_price)}
                <span className="font-sans text-sm font-normal text-muted"> / month</span>
              </p>
              <p className="mt-2 text-sm text-muted">{pkg.description}</p>
              <ul className="mt-5 space-y-2 border-t border-line pt-4 text-sm text-ink">
                {pkg.benefits.map((b) => (
                  <li key={b}>• {b}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div id="apply" className="mt-12">
          <CampaignApplicationForm packages={packages} />
        </div>
      </div>
    </div>
  );
}
