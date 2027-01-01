import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import {
  Building2,
  ChevronRight,
  Clock,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
} from 'lucide-react';
import {
  getBusinessBySlug,
  getProductsForBusiness,
  getRelatedBusinesses,
} from '@/lib/services/marketplace';
import { resolveImageUrl } from '@/lib/services/storage';
import { buildWhatsAppLink } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { BusinessCard } from '@/components/businesses/BusinessCard';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/Reveal';
import { getServerI18n } from '@/i18n/server';
import { getBusinessCategoryLabel } from '@/i18n/translate';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ business }, { t }] = await Promise.all([
    getBusinessBySlug(slug),
    getServerI18n(),
  ]);
  if (!business) return { title: t('meta.businessNotFoundTitle') };
  return {
    title: business.name,
    description: business.description.slice(0, 160),
  };
}

export default async function BusinessDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ business, source }, { locale, t }] = await Promise.all([
    getBusinessBySlug(slug),
    getServerI18n(),
  ]);
  if (!business) notFound();

  const [{ items: products }, relatedBusinesses] = await Promise.all([
    getProductsForBusiness(business.id, business.owner_id),
    getRelatedBusinesses(business.id, business.category),
  ]);

  const coverUrl = resolveImageUrl(business.image_path, 'business-images');
  const locationText = business.location
    ? `${business.location.town}, ${business.location.district}`
    : t('common.kigeziRegion');
  const waLink = buildWhatsAppLink(
    business.whatsapp || business.phone,
    t('extraLabels.whatsappGreetingBusiness', { name: business.name })
  );
  const initials = business.name
    .split(/\s+/)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() || '')
    .join('');

  const categoryLabel = getBusinessCategoryLabel(locale, business.category);

  return (
    <div>
      <DemoBanner source={source} />

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label={t('extraLabels.breadcrumbAria')} className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <Link href="/" className="editorial-link hover:text-raspberry">
            {t('nav.home')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-line-strong" aria-hidden="true" />
          <Link href="/businesses" className="editorial-link hover:text-raspberry">
            {t('nav.businessDirectory')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-line-strong" aria-hidden="true" />
          <span className="font-semibold text-ink truncate max-w-[220px] sm:max-w-sm">
            {business.name}
          </span>
        </nav>

        <div className="mt-6 overflow-hidden border border-line bg-white">
          <div className="relative aspect-[16/6] min-h-[220px] w-full overflow-hidden bg-stone">
            <SafeImage src={coverUrl} alt={business.name} priority />
            <div className="absolute inset-0 bg-gradient-to-t from-black/65 via-black/15 to-transparent" />
          </div>

          <div className="px-6 pb-8 pt-6 sm:px-8">
            <div className="flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
              <div className="flex items-end gap-5">
                <div className="-mt-14 flex h-20 w-20 shrink-0 items-center justify-center border-4 border-white bg-ink text-ivory sm:h-24 sm:w-24">
                  {initials ? (
                    <span className="font-display text-2xl font-bold tracking-tight">
                      {initials}
                    </span>
                  ) : (
                    <Building2 className="h-8 w-8" aria-hidden="true" />
                  )}
                </div>
                <div className="min-w-0 pt-1">
                  <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
                    {categoryLabel} · {locationText}
                    {business.is_demo ? ` · ${t('common.demoListing')}` : ''}
                  </p>
                  <h1 className="mt-1 flex flex-wrap items-center gap-2 font-display text-3xl font-medium tracking-[-0.03em] text-ink sm:text-4xl">
                    <span>{business.name}</span>
                    {business.verification_status === 'verified' && (
                      <ShieldCheck
                        className="h-5 w-5 text-raspberry shrink-0"
                        aria-label={t('common.verifiedBusiness')}
                      />
                    )}
                  </h1>
                </div>
              </div>

              <div className="flex flex-wrap gap-2.5 shrink-0">
                {business.phone && (
                  <a
                    href={`tel:${business.phone}`}
                    className={buttonClasses({ variant: 'primary', size: 'md' })}
                  >
                    <Phone className="h-4 w-4" aria-hidden="true" />
                    {t('businessDetail.callBusiness')}
                  </a>
                )}
                {waLink && (
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={buttonClasses({
                      variant: business.phone ? 'outline' : 'primary',
                      size: 'md',
                    })}
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    {t('businessDetail.whatsApp')}
                  </a>
                )}
                {!business.phone && !waLink && (
                  <Link
                    href="/contact"
                    className={buttonClasses({ variant: 'outline', size: 'md' })}
                  >
                    {t('businessDetail.contactPlatform')}
                  </Link>
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <Reveal className="lg:col-span-7">
            <div className="border-t border-line pt-7">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                {t('businessDetail.aboutBusiness', { name: business.name })}
              </h2>
              <p className="mt-4 max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px] whitespace-pre-line">
                {business.description}
              </p>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-5">
            <div className="bg-stone p-7">
              <h2 className="font-display text-xl font-semibold text-ink">
                {t('businessDetail.businessDetails')}
              </h2>
              <dl className="mt-4 divide-y divide-line text-sm">
                <div className="flex items-start justify-between gap-4 py-3.5">
                  <dt className="flex items-center gap-2 text-muted shrink-0">
                    <ShieldCheck className="h-4 w-4 text-raspberry" aria-hidden="true" />
                    {t('businessDetail.status')}
                  </dt>
                  <dd
                    className={
                      business.verification_status === 'verified'
                        ? 'text-right font-semibold text-raspberry'
                        : 'text-right font-medium text-muted'
                    }
                  >
                    {business.verification_status === 'verified'
                      ? t('common.verifiedBusiness')
                      : business.is_demo
                      ? t('common.demoUnverified')
                      : t('common.pendingVerification')}
                  </dd>
                </div>

                <div className="flex items-start justify-between gap-4 py-3.5">
                  <dt className="flex items-center gap-2 text-muted shrink-0">
                    <MapPin className="h-4 w-4 text-raspberry" aria-hidden="true" />
                    {t('businessDetail.location')}
                  </dt>
                  <dd className="text-right font-medium text-ink">
                    {business.address_line ? `${business.address_line}, ` : ''}
                    {locationText}
                  </dd>
                </div>

                {business.operating_hours && (
                  <div className="flex items-start justify-between gap-4 py-3.5">
                    <dt className="flex items-center gap-2 text-muted shrink-0">
                      <Clock className="h-4 w-4 text-raspberry" aria-hidden="true" />
                      {t('businessDetail.hours')}
                    </dt>
                    <dd className="text-right font-medium text-ink">
                      {business.operating_hours}
                    </dd>
                  </div>
                )}

                {business.phone && (
                  <div className="flex items-start justify-between gap-4 py-3.5">
                    <dt className="flex items-center gap-2 text-muted shrink-0">
                      <Phone className="h-4 w-4 text-raspberry" aria-hidden="true" />
                      {t('businessDetail.phone')}
                    </dt>
                    <dd className="text-right font-mono font-medium text-raspberry tabular-nums">
                      <a href={`tel:${business.phone}`} className="editorial-link">
                        {business.phone}
                      </a>
                    </dd>
                  </div>
                )}

                {business.email && (
                  <div className="flex items-start justify-between gap-4 py-3.5">
                    <dt className="flex items-center gap-2 text-muted shrink-0">
                      <Mail className="h-4 w-4 text-raspberry" aria-hidden="true" />
                      {t('businessDetail.email')}
                    </dt>
                    <dd className="text-right font-medium text-raspberry break-all">
                      <a href={`mailto:${business.email}`} className="hover:underline">
                        {business.email}
                      </a>
                    </dd>
                  </div>
                )}
              </dl>

              {!business.phone && !waLink && (
                <p className="mt-4 text-xs text-muted">
                  {t('businessDetail.noPhoneNote')}
                </p>
              )}
            </div>
          </Reveal>
        </div>

        {products.length > 0 && (
          <section className="mt-20 border-t border-line pt-14">
            <Reveal className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink">
                  {t('businessDetail.availableProducts')}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {t('businessDetail.availableProductsSub', { name: business.name })}
                </p>
              </div>
              <Link
                href="/marketplace"
                className="editorial-link text-sm font-semibold text-ink hover:text-raspberry whitespace-nowrap shrink-0"
              >
                {t('businessDetail.fullMarketplace')}
              </Link>
            </Reveal>
            <StaggerGrid className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {products.map((product) => (
                <StaggerItem key={product.id} className="h-full">
                  <ProductCard product={product} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}

        {relatedBusinesses.length > 0 && (
          <section className="mt-20 border-t border-line pt-14">
            <Reveal className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink">
                  {t('businessDetail.moreBusinesses')}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {t('businessDetail.moreBusinessesSub')}
                </p>
              </div>
              <Link
                href="/businesses"
                className="editorial-link text-sm font-semibold text-ink hover:text-raspberry whitespace-nowrap shrink-0"
              >
                {t('common.openDirectory')}
              </Link>
            </Reveal>
            <StaggerGrid className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {relatedBusinesses.map((biz) => (
                <StaggerItem key={biz.id} className="h-full">
                  <BusinessCard business={biz} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}
      </div>
    </div>
  );
}
