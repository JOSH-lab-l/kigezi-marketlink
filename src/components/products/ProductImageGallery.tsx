'use client';

import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronLeft, ChevronRight, Expand, X } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { cn } from '@/lib/utils/format';
import { useLanguage } from '@/i18n/useLanguage';

export interface GalleryImage {
  id: string;
  url: string | null;
  alt: string;
}

interface ProductImageGalleryProps {
  images: GalleryImage[];
  productName: string;
}

export function ProductImageGallery({ images, productName }: ProductImageGalleryProps) {
  const { t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const safeImages =
    images.length > 0
      ? images
      : [{ id: 'placeholder', url: null, alt: productName }];
  const current = safeImages[activeIndex] ?? safeImages[0];

  useEffect(() => {
    if (!lightboxOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight' && safeImages.length > 1) {
        setActiveIndex((prev) => (prev + 1) % safeImages.length);
      }
      if (e.key === 'ArrowLeft' && safeImages.length > 1) {
        setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [lightboxOpen, safeImages.length]);

  return (
    <div className="space-y-3">
      <div className="group relative aspect-[4/3] w-full overflow-hidden border border-line bg-stone">
        <AnimatePresence mode="wait">
          <motion.div
            key={current.id}
            initial={prefersReduced ? false : { opacity: 0.4, scale: 1.015 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={prefersReduced ? undefined : { opacity: 0.4 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
            className="h-full w-full"
          >
            <SafeImage src={current.url} alt={current.alt} priority />
          </motion.div>
        </AnimatePresence>

        {current.url && (
          <button
            type="button"
            onClick={() => setLightboxOpen(true)}
            aria-label={t('productDetail.openFullSizeImage')}
            className="absolute right-4 bottom-4 inline-flex h-10 w-10 items-center justify-center bg-ivory/95 text-ink transition-colors hover:bg-raspberry hover:text-white cursor-pointer"
          >
            <Expand className="h-4 w-4" aria-hidden="true" />
          </button>
        )}

        {safeImages.length > 1 && (
          <>
            <button
              type="button"
              onClick={() =>
                setActiveIndex((prev) => (prev - 1 + safeImages.length) % safeImages.length)
              }
              aria-label={t('productDetail.prevImage')}
              className="absolute left-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center bg-ivory/90 text-ink transition-colors hover:bg-raspberry hover:text-white cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setActiveIndex((prev) => (prev + 1) % safeImages.length)}
              aria-label={t('productDetail.nextImage')}
              className="absolute right-3 top-1/2 -translate-y-1/2 inline-flex h-10 w-10 items-center justify-center bg-ivory/90 text-ink transition-colors hover:bg-raspberry hover:text-white cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </>
        )}
      </div>

      {safeImages.length > 1 && (
        <div className="grid grid-cols-4 gap-2.5 sm:grid-cols-5">
          {safeImages.map((img, index) => (
            <button
              key={img.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              aria-label={`${index + 1} / ${safeImages.length}`}
              aria-pressed={index === activeIndex}
              className={cn(
                'aspect-[4/3] overflow-hidden border bg-stone transition-all cursor-pointer',
                index === activeIndex
                  ? 'border-raspberry ring-2 ring-raspberry/25'
                  : 'border-line opacity-75 hover:opacity-100 hover:border-line-strong'
              )}
            >
              <SafeImage src={img.url} alt={img.alt} />
            </button>
          ))}
        </div>
      )}

      <AnimatePresence>
        {lightboxOpen && current.url && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            role="dialog"
            aria-modal="true"
            aria-label={productName}
            onClick={() => setLightboxOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-ink/92 p-4 backdrop-blur-xs"
          >
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              aria-label={t('productDetail.closePreview')}
              className="absolute right-5 top-5 inline-flex h-11 w-11 items-center justify-center border border-ivory/35 text-ivory transition-colors hover:bg-ivory hover:text-ink cursor-pointer"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
            <motion.img
              initial={prefersReduced ? false : { scale: 0.96, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={prefersReduced ? undefined : { scale: 0.96, opacity: 0 }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              src={current.url}
              alt={current.alt}
              referrerPolicy="no-referrer"
              onClick={(e) => e.stopPropagation()}
              className="max-h-[88vh] max-w-[92vw] object-contain shadow-2xl"
            />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
