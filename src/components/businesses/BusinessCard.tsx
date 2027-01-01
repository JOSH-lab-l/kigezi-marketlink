import Link from 'next/link';
import type { Business } from '@/types/database';
import { resolveImageUrl } from '@/lib/services/storage';
import { BUSINESS_CATEGORY_LABELS } from '@/lib/utils/format';
import { SafeImage } from '@/components/ui/SafeImage';

interface BusinessCardProps {
  business: Business;
}

export function BusinessCard({ business }: BusinessCardProps) {
  const imageUrl = resolveImageUrl(business.image_path, 'business-images');
  const locationText = business.location
    ? `${business.location.town}, ${business.location.district}`
    : 'Kigezi Region';

  return (
    <article className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-md">
      <Link href={`/businesses/${business.slug}`} className="block aspect-[4/3] w-full overflow-hidden bg-cream">
        <SafeImage
          src={imageUrl}
          alt={business.name}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <span>{BUSINESS_CATEGORY_LABELS[business.category]}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{locationText}</span>
        </div>

        <Link
          href={`/businesses/${business.slug}`}
          className="mt-1.5 font-display text-base font-semibold leading-snug text-ink group-hover:text-forest line-clamp-1"
        >
          {business.name}
        </Link>

        <p className="mt-1.5 text-sm leading-relaxed text-muted line-clamp-2">
          {business.description}
        </p>

        <div className="mt-auto pt-3 flex items-center justify-between border-t border-line/70 text-xs text-muted">
          <span>
            {business.verification_status === 'verified'
              ? 'Verified business'
              : business.is_demo
              ? 'Demo listing · Unverified'
              : 'Verification pending'}
          </span>
          <Link
            href={`/businesses/${business.slug}`}
            className="font-semibold text-forest hover:underline underline-offset-4"
          >
            View profile
          </Link>
        </div>
      </div>
    </article>
  );
}
