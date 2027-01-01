'use client';

import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight, ArrowUpRight, Search } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';
import { useLanguage } from '@/i18n/useLanguage';
import { getProductCategoryDisplayName } from '@/i18n/translate';

interface HeroCategoryLink {
  name: string;
  slug: string;
}

interface HeroSectionProps {
  quickCategories: HeroCategoryLink[];
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroSection({ quickCategories }: HeroSectionProps) {
  const { locale, t } = useLanguage();
  const prefersReduced = useReducedMotion();
  const wrapperRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: wrapperRef,
    offset: ['start start', 'end start'],
  });
  const imageY = useTransform(scrollYProgress, [0, 1], ['0%', prefersReduced ? '0%' : '8%']);

  return (
    <section
      ref={wrapperRef}
      className="relative flex min-h-[620px] items-end overflow-hidden bg-charcoal-deep text-white lg:min-h-[min(780px,88vh)]"
    >
      {/* Full-bleed cinematic farmer photograph in the Kigezi highlands */}
      <motion.div
        style={{ y: imageY }}
        className="absolute inset-x-0 -top-6 -bottom-6"
      >
        <SafeImage
          src="/images/hero-kigezi-farmer.jpg"
          alt={t('extraLabels.heroImageAlt')}
          priority
          className="h-full w-full object-cover object-[center_35%]"
        />
      </motion.div>

      {/* Dark charcoal photographic scrim for crisp white typography readability */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-black/78 via-black/42 to-black/15"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-28 pb-10 sm:px-6 lg:px-8 lg:pb-14">
        <div className="max-w-3xl">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="text-xs font-bold uppercase tracking-[0.14em] text-gold"
          >
            {t('hero.eyebrow')}
          </motion.p>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
            className="mt-4 font-display text-[clamp(2.4rem,5.8vw,5.1rem)] font-bold leading-[0.98] tracking-[-0.035em] text-white"
          >
            {t('hero.headline')}
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
            className="mt-6 max-w-xl text-base leading-relaxed text-white/85 sm:text-lg"
          >
            {t('hero.description')}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: EASE }}
            className="mt-7 flex flex-wrap items-center gap-5"
          >
            <Link
              href="/marketplace"
              className={buttonClasses({ variant: 'primary', size: 'lg' })}
            >
              <span>{t('hero.ctaMarketplace')}</span>
              <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/businesses"
              className="editorial-link text-sm font-semibold text-white hover:text-gold"
            >
              <span>{t('hero.ctaDirectory')}</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </motion.div>

          {/* Compact editorial inline search anchored quietly below CTAs */}
          <motion.form
            action="/marketplace"
            method="GET"
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22, ease: EASE }}
            className="mt-7 flex max-w-xl flex-col gap-0 bg-white/95 backdrop-blur-sm p-1 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                name="search"
                placeholder={t('hero.searchPlaceholder')}
                aria-label={t('hero.searchAria')}
                className="h-11 w-full bg-transparent pl-10 pr-3 text-sm text-ink placeholder:text-muted focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className={buttonClasses({
                variant: 'primary',
                size: 'sm',
                className: 'h-11 w-full sm:w-auto px-6',
              })}
            >
              {t('common.search')}
            </button>
          </motion.form>
        </div>

        {/* Hairline bottom strip matching editorial layout */}
        <div className="mt-10 grid gap-4 text-xs text-white/85 sm:grid-cols-3 sm:gap-8">
          <div className="border-t border-white/40 pt-2.5 flex flex-wrap items-center justify-between gap-2">
            <span className="font-semibold text-white">{t('hero.stripKabaleFirst')}</span>
            {quickCategories.length > 0 && (
              <Link
                href={`/marketplace?category=${encodeURIComponent(quickCategories[0].slug)}`}
                className="editorial-link text-white/80 hover:text-gold"
              >
                {getProductCategoryDisplayName(
                  locale,
                  quickCategories[0].name,
                  quickCategories[0].slug
                )}
              </Link>
            )}
          </div>
          <div className="border-t border-white/40 pt-2.5">
            <span className="font-semibold text-white">{t('hero.stripFarmToCustomer')}</span>
          </div>
          <div className="border-t border-white/40 pt-2.5">
            <span className="font-semibold text-white">{t('hero.stripMadeForMobile')}</span>
          </div>
        </div>
      </div>
    </section>
  );
}
