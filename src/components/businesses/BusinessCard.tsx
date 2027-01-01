import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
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
    <article className="group flex h-full flex-col overflow-hidden bg-stone transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]">
      <Link
        href={`/businesses/${business.slug}`}
        className="block aspect-[4/3] w-full overflow-hidden bg-cream"
        aria-label={`View ${business.name}`}
      >
        <SafeImage
          src={imageUrl}
          alt={business.name}
          className="transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <span className="font-medium text-raspberry">
            {BUSINESS_CATEGORY_LABELS[business.category]}
          </span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{locationText}</span>
        </div>

        <Link
          href={`/businesses/${business.slug}`}
          className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-raspberry line-clamp-1"
        >
          {business.name}
        </Link>

        <p className="mt-2 text-sm leading-relaxed text-muted line-clamp-2">
          {business.description}
        </p>

        <div className="mt-auto pt-5 flex items-center justify-between gap-2 border-t border-line/80 text-xs">
          <span className={business.verification_status === 'verified' ? 'font-semibold text-raspberry' : 'text-muted'}>
            {business.verification_status === 'verified'
              ? 'Verified business'
              : business.is_demo
              ? 'Demo listing · Unverified'
              : 'Pending verification'}
          </span>
          <Link
            href={`/businesses/${business.slug}`}
            className="editorial-link font-semibold text-ink hover:text-raspberry whitespace-nowrap shrink-0"
          >
            View profile
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </article>
  );
}
