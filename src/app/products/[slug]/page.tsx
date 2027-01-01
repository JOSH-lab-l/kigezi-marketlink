import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { Calendar, ChevronRight, MapPin, ShieldCheck, Tag } from 'lucide-react';
import { getServerSession } from '@/lib/auth/session';
import { getProductBySlug } from '@/lib/services/marketplace';
import { resolveImageUrl } from '@/lib/services/storage';
import { formatDate, formatNumber, formatUGX } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { ProductImageGallery } from '@/components/products/ProductImageGallery';
import { ProductPurchasePanel } from '@/components/products/ProductPurchasePanel';
import { Reveal, StaggerGrid, StaggerItem } from '@/components/ui/Reveal';
import { getServerI18n } from '@/i18n/server';
import { getProductCategoryDisplayName } from '@/i18n/translate';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const [{ product }, { t }] = await Promise.all([
    getProductBySlug(slug),
    getServerI18n(),
  ]);
  if (!product) return { title: t('meta.productNotFoundTitle') };
  return {
    title: product.name,
    description: product.description.slice(0, 160),
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [{ product, related, source }, session, { locale, t }] = await Promise.all([
    getProductBySlug(slug),
    getServerSession(),
    getServerI18n(),
  ]);

  if (!product) notFound();

  const galleryImages = (product.images ?? []).map((img) => ({
    id: img.id,
    url: resolveImageUrl(img.storage_path, 'product-images'),
    alt: img.alt_text || product.name,
  }));

  const locationText = product.location
    ? `${product.location.town}, ${product.location.district}`
    : t('common.kigeziRegion');

  const categoryName = product.category
    ? getProductCategoryDisplayName(locale, product.category.name, product.category.slug)
    : t('productDetail.produceFallback');

  return (
    <div>
      <DemoBanner source={source} />

      <div className="mx-auto max-w-[1440px] px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
        <nav aria-label={t('extraLabels.breadcrumbAria')} className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
          <Link href="/" className="editorial-link hover:text-raspberry">
            {t('nav.home')}
          </Link>
          <ChevronRight className="h-3.5 w-3.5 text-line-strong" aria-hidden="true" />
          <Link href="/marketplace" className="editorial-link hover:text-raspberry">
            {t('nav.marketplace')}
          </Link>
          {product.category && (
            <>
              <ChevronRight className="h-3.5 w-3.5 text-line-strong" aria-hidden="true" />
              <Link
                href={`/marketplace?category=${encodeURIComponent(product.category.slug)}`}
                className="editorial-link hover:text-raspberry"
              >
                {categoryName}
              </Link>
            </>
          )}
          <ChevronRight className="h-3.5 w-3.5 text-line-strong" aria-hidden="true" />
          <span className="font-semibold text-ink truncate max-w-[200px] sm:max-w-xs">
            {product.name}
          </span>
        </nav>

        {/* Mobile-first header */}
        <div className="mt-5 lg:hidden">
          <p className="text-xs font-semibold uppercase tracking-[0.1em] text-raspberry">
            {categoryName} · {locationText}
          </p>
          <h1 className="mt-1.5 font-display text-3xl font-medium leading-tight tracking-[-0.03em] text-ink">
            {product.name}
          </h1>
          <p className="mt-2 font-mono text-2xl font-semibold text-raspberry tabular-nums">
            {formatUGX(product.price)}
            <span className="font-sans text-sm font-normal text-muted"> / {product.unit}</span>
          </p>
        </div>

        <div className="mt-7 grid gap-10 lg:grid-cols-12 lg:items-start">
          <div className="space-y-8 lg:col-span-7">
            <ProductImageGallery images={galleryImages} productName={product.name} />

            <Reveal className="space-y-6 border-t border-line pt-7">
              <div className="hidden lg:block">
                <p className="text-xs font-semibold uppercase tracking-[0.12em] text-raspberry">
                  {categoryName} · {locationText}
                  {product.is_demo ? ` · ${t('common.demoListing')}` : ''}
                </p>
                <h1 className="mt-2 font-display text-[clamp(2rem,3.4vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em] text-ink">
                  {product.name}
                </h1>
              </div>

              <div className="space-y-2">
                <h2 className="font-display text-lg font-semibold text-ink">
                  {t('productDetail.productDescription')}
                </h2>
                <p className="max-w-2xl text-sm leading-relaxed text-muted sm:text-[15px] whitespace-pre-line">
                  {product.description}
                </p>
              </div>

              {/* Hairline-divided specification strip matching Durable's story notes */}
              <dl className="grid border-y border-line sm:grid-cols-3 text-sm">
                <div className="py-5 sm:pr-6 sm:border-r sm:border-line">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <Tag className="h-3.5 w-3.5 text-raspberry" aria-hidden="true" />
                    {t('productDetail.unitMinOrder')}
                  </dt>
                  <dd className="mt-1.5 font-display text-lg font-semibold text-ink tabular-nums">
                    {formatNumber(Math.max(1, product.minimum_order_quantity || 1))} {product.unit}
                  </dd>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:px-6 sm:border-r sm:border-line">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <MapPin className="h-3.5 w-3.5 text-raspberry" aria-hidden="true" />
                    {t('productDetail.sourceLocation')}
                  </dt>
                  <dd className="mt-1.5 font-display text-lg font-semibold text-ink">
                    {locationText}
                  </dd>
                </div>
                <div className="border-t border-line py-5 sm:border-t-0 sm:pl-6">
                  <dt className="flex items-center gap-1.5 text-xs text-muted">
                    <Calendar className="h-3.5 w-3.5 text-raspberry" aria-hidden="true" />
                    {t('productDetail.lastUpdated')}
                  </dt>
                  <dd className="mt-1.5 font-display text-lg font-semibold text-ink">
                    {formatDate(product.updated_at, locale)}
                  </dd>
                </div>
              </dl>

              <div className="bg-stone p-6">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.1em] text-muted">
                      {t('productDetail.listedBy')}
                    </p>
                    <p className="mt-1 flex items-center gap-1.5 font-display text-xl font-semibold text-ink">
                      {product.seller?.full_name || t('common.localSeller')}
                      {product.seller?.seller_verification_status === 'verified' && (
                        <ShieldCheck className="h-4 w-4 text-raspberry shrink-0" aria-hidden="true" />
                      )}
                    </p>
                    <p className="mt-0.5 text-xs text-muted">
                      {product.seller?.town && product.seller?.district
                        ? `${product.seller.town}, ${product.seller.district}`
                        : locationText}{' '}
                      ·{' '}
                      {product.seller?.seller_verification_status === 'verified'
                        ? t('common.verifiedSeller')
                        : t('common.pendingVerification')}
                    </p>
                  </div>
                  <Link
                    href="/businesses"
                    className="editorial-link text-xs font-semibold text-raspberry whitespace-nowrap shrink-0"
                  >
                    {t('productDetail.browseLocalDirectory')}
                  </Link>
                </div>
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-24">
              <ProductPurchasePanel
                product={product}
                isAuthenticated={Boolean(session.user)}
                supabaseConfigured={session.configured}
              />
            </div>
          </div>
        </div>

        {related.length > 0 && (
          <section className="mt-20 border-t border-line pt-14">
            <Reveal className="flex items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-3xl font-medium tracking-[-0.03em] text-ink">
                  {t('productDetail.relatedProduce')}
                </h2>
                <p className="mt-1 text-sm text-muted">
                  {t('productDetail.relatedSub')}
                </p>
              </div>
              <Link
                href="/marketplace"
                className="editorial-link text-sm font-semibold text-ink hover:text-raspberry whitespace-nowrap shrink-0"
              >
                {t('common.viewAll')}
              </Link>
            </Reveal>
            <StaggerGrid className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <StaggerItem key={item.id} className="h-full">
                  <ProductCard product={item} />
                </StaggerItem>
              ))}
            </StaggerGrid>
          </section>
        )}
      </div>
    </div>
  );
}
