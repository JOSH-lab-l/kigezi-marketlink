'use client';

import Link from 'next/link';
import { motion } from 'framer-motion';
import type { Product } from '@/types/database';
import { resolveImageUrl } from '@/lib/services/storage';
import { formatNumber, formatUGX } from '@/lib/utils/format';
import { SafeImage } from '@/components/ui/SafeImage';

interface ProductCardProps {
  product: Product;
}

export function ProductCard({ product }: ProductCardProps) {
  const imagePath = product.images?.[0]?.storage_path ?? null;
  const imageUrl = resolveImageUrl(imagePath, 'product-images');
  const alt = product.images?.[0]?.alt_text || product.name;
  const locationText = product.location
    ? `${product.location.town}, ${product.location.district}`
    : 'Kigezi';

  return (
    <motion.article
      whileHover={{ y: -2 }}
      transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col overflow-hidden rounded-xl border border-line bg-white transition-shadow hover:shadow-md"
    >
      <Link href={`/products/${product.slug}`} className="block aspect-[4/3] w-full overflow-hidden bg-cream">
        <SafeImage
          src={imageUrl}
          alt={alt}
          className="transition-transform duration-300 ease-out group-hover:scale-[1.03]"
        />
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <span>{product.category?.name ?? 'Produce'}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{locationText}</span>
          {product.is_demo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-medium text-forest">Demo</span>
            </>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-1.5 font-display text-base font-semibold leading-snug text-ink transition-colors group-hover:text-forest line-clamp-2"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-3 flex items-baseline justify-between gap-2 border-t border-line/70">
          <p className="font-mono text-sm font-medium text-forest tabular-nums">
            {formatUGX(product.price)}
            <span className="font-sans text-xs font-normal text-muted"> / {product.unit}</span>
          </p>
          <p className="text-xs text-muted tabular-nums whitespace-nowrap shrink-0">
            {product.status === 'available'
              ? `${formatNumber(product.available_quantity)} avail.`
              : 'Out of stock'}
          </p>
        </div>
      </div>
    </motion.article>
  );
}
