import Link from 'next/link';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import { ArrowLeft } from 'lucide-react';
import { getServerSession } from '@/lib/auth/session';
import { getProductBySlug } from '@/lib/services/marketplace';
import { resolveImageUrl } from '@/lib/services/storage';
import { formatDate } from '@/lib/utils/format';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { SafeImage } from '@/components/ui/SafeImage';
import { ProductCard } from '@/components/marketplace/ProductCard';
import { ProductPurchasePanel } from '@/components/products/ProductPurchasePanel';

export const dynamic = 'force-dynamic';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const { product } = await getProductBySlug(slug);
  if (!product) return { title: 'Product Not Found' };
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
  const [{ product, related, source }, session] = await Promise.all([
    getProductBySlug(slug),
    getServerSession(),
  ]);

  if (!product) notFound();

  const mainImage = resolveImageUrl(product.images?.[0]?.storage_path, 'product-images');

  return (
    <div>
      <DemoBanner source={source} />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          href="/marketplace"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-muted hover:text-forest"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="aspect-[4/3] w-full overflow-hidden rounded-2xl border border-line bg-cream">
              <SafeImage
                src={mainImage}
                alt={product.images?.[0]?.alt_text || product.name}
                priority
              />
            </div>

            {product.images && product.images.length > 1 && (
              <div className="grid grid-cols-4 gap-3">
                {product.images.map((img) => (
                  <div
                    key={img.id}
                    className="aspect-[4/3] overflow-hidden rounded-lg border border-line bg-cream"
                  >
                    <SafeImage
                      src={resolveImageUrl(img.storage_path, 'product-images')}
                      alt={img.alt_text || product.name}
                    />
                  </div>
                ))}
              </div>
            )}

            <div className="space-y-3 border-t border-line pt-6">
              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span>{product.category?.name || 'Produce'}</span>
                <span aria-hidden="true">·</span>
                <span>
                  {product.location
                    ? `${product.location.town}, ${product.location.district}`
                    : 'Kigezi'}
                </span>
                <span aria-hidden="true">·</span>
                <span>Updated {formatDate(product.updated_at)}</span>
                {product.is_demo && (
                  <>
                    <span aria-hidden="true">·</span>
                    <span className="font-semibold text-forest">Demo listing</span>
                  </>
                )}
              </div>
              <h1 className="font-display text-3xl font-bold tracking-tight text-ink">
                {product.name}
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted">
                {product.description}
              </p>
            </div>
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
          <section className="mt-16 border-t border-line pt-12">
            <h2 className="font-display text-2xl font-bold text-ink">Related produce</h2>
            <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <ProductCard key={item.id} product={item} />
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
