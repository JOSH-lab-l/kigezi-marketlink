'use client';

import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { motion } from 'framer-motion';
import type { Product } from '@/types/database';
import { resolveImageUrl } from '@/lib/services/storage';
import { formatNumber, formatUGX } from '@/lib/utils/format';
import { useLanguage } from '@/i18n/useLanguage';
import { getProductCategoryDisplayName } from '@/i18n/translate';
import { SafeImage } from '@/components/ui/SafeImage';

interface ProductCardProps {
  product: Product;
  disableHoverLift?: boolean;
}

export function ProductCard({ product, disableHoverLift = false }: ProductCardProps) {
  const { locale, t } = useLanguage();
  const imagePath = product.images?.[0]?.storage_path ?? null;
  const imageUrl = resolveImageUrl(imagePath, 'product-images');
  const alt = product.images?.[0]?.alt_text || product.name;
  const locationText = product.location
    ? `${product.location.town}, ${product.location.district}`
    : t('common.kigeziRegion');

  const categoryLabel = product.category?.name
    ? getProductCategoryDisplayName(locale, product.category.name, product.category.slug)
    : t('productDetail.produceFallback');

  return (
    <motion.article
      whileHover={disableHoverLift ? undefined : { y: -4 }}
      transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
      className={
        disableHoverLift
          ? 'group flex h-full flex-col overflow-hidden bg-stone transition-colors duration-300 hover:bg-surface'
          : 'group flex h-full flex-col overflow-hidden bg-stone transition-shadow duration-300 hover:shadow-[var(--shadow-card-hover)]'
      }
    >
      <Link
        href={`/products/${product.slug}`}
        className="block aspect-[4/3] w-full overflow-hidden bg-cream"
        aria-label={`${t('common.view')} ${product.name}`}
      >
        <SafeImage
          src={imageUrl}
          alt={alt}
          className="transition-transform duration-500 ease-out group-hover:scale-105"
        />
      </Link>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-1.5 text-xs text-muted">
          <span className="font-medium text-raspberry truncate">{categoryLabel}</span>
          <span aria-hidden="true">·</span>
          <span className="truncate">{locationText}</span>
          {product.is_demo && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-semibold text-ink shrink-0">{t('common.demo')}</span>
            </>
          )}
        </div>

        <Link
          href={`/products/${product.slug}`}
          className="mt-2 font-display text-xl font-semibold leading-snug tracking-[-0.02em] text-ink transition-colors group-hover:text-raspberry line-clamp-2"
        >
          {product.name}
        </Link>

        <div className="mt-auto pt-5 flex items-end justify-between gap-3 border-t border-line/80">
          <div>
            <p className="font-mono text-[15px] font-semibold text-raspberry tabular-nums leading-none">
              {formatUGX(product.price)}
            </p>
            <p className="mt-1.5 text-xs text-muted tabular-nums">
              {t('common.perUnit', { unit: product.unit })} ·{' '}
              {product.status === 'available'
                ? t('common.availableUnits', { count: formatNumber(product.available_quantity) })
                : t('common.outOfStock')}
            </p>
          </div>
          <Link
            href={`/products/${product.slug}`}
            aria-label={`${t('common.view')} ${product.name}`}
            className="editorial-link text-xs font-semibold text-ink hover:text-raspberry shrink-0"
          >
            {t('common.view')}
            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
          </Link>
        </div>
      </div>
    </motion.article>
  );
}
