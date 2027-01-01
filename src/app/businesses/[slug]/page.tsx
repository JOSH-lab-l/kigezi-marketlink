import Link from 'next/link';
import { notFound } from 'next/navigation';
import { ArrowLeft, MessageCircle, Phone } from 'lucide-react';
import { getBusinessBySlug } from '@/lib/services/marketplace';
import { resolveImageUrl } from '@/lib/services/storage';
import { buildWhatsAppLink, BUSINESS_CATEGORY_LABELS } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { SafeImage } from '@/components/ui/SafeImage';

export const dynamic = 'force-dynamic';

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const { business, source } = await getBusinessBySlug(slug);
  if (!business) notFound();

  const waLink = buildWhatsAppLink(
    business.whatsapp || business.phone,
    `Hello ${business.name}, I found your profile on Kigezi MarketLink.`
  );

  return (
    <div>
      <DemoBanner source={source} />
      <div className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/businesses"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Directory
        </Link>

        <div className="mt-6 grid gap-8 md:grid-cols-12">
          <div className="md:col-span-6">
            <div className="aspect-[4/3] overflow-hidden rounded-2xl border border-line bg-cream">
              <SafeImage
                src={resolveImageUrl(business.image_path, 'business-images')}
                alt={business.name}
                priority
              />
            </div>
          </div>

          <div className="space-y-4 md:col-span-6">
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
              <span>{BUSINESS_CATEGORY_LABELS[business.category]}</span>
              <span aria-hidden="true">·</span>
              <span>
                {business.location
                  ? `${business.location.town}, ${business.location.district}`
                  : 'Kigezi'}
              </span>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-forest">
                {business.verification_status === 'verified'
                  ? 'Verified'
                  : 'Unverified'}
              </span>
            </div>

            <h1 className="font-display text-3xl font-bold text-ink">{business.name}</h1>
            <p className="text-sm leading-relaxed text-muted">{business.description}</p>

            <dl className="space-y-2 border-t border-line pt-4 text-sm">
              {business.address_line && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Address</dt>
                  <dd className="text-right font-medium text-ink">{business.address_line}</dd>
                </div>
              )}
              {business.operating_hours && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Hours</dt>
                  <dd className="text-right font-medium text-ink">{business.operating_hours}</dd>
                </div>
              )}
              {business.email && (
                <div className="flex justify-between gap-4">
                  <dt className="text-muted">Email</dt>
                  <dd className="text-right font-medium text-ink">{business.email}</dd>
                </div>
              )}
            </dl>

            <div className="flex flex-wrap gap-3 pt-2">
              {business.phone && (
                <a
                  href={`tel:${business.phone}`}
                  className="inline-flex h-10 items-center gap-2 rounded-lg bg-forest px-4 text-sm font-semibold text-white hover:bg-forest-deep"
                >
                  <Phone className="h-4 w-4" />
                  Call Business
                </a>
              )}
              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-forest px-4 text-sm font-semibold text-forest hover:bg-cream"
                >
                  <MessageCircle className="h-4 w-4" />
                  WhatsApp
                </a>
              )}
              {!business.phone && !waLink && (
                <p className="text-xs text-muted">
                  No verified phone contact attached to this demonstration profile.
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
