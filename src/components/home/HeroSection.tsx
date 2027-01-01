'use client';

import Link from 'next/link';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { useRef } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { SafeImage } from '@/components/ui/SafeImage';
import { buttonClasses } from '@/components/ui/Button';

interface HeroCategoryLink {
  name: string;
  slug: string;
}

interface HeroSectionProps {
  quickCategories: HeroCategoryLink[];
}

const EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];

export function HeroSection({ quickCategories }: HeroSectionProps) {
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
      className="relative flex min-h-[600px] items-end overflow-hidden bg-forest-deep text-ivory lg:min-h-[min(780px,85vh)]"
    >
      {/* Full-bleed Kigezi highlands background matching Durable's editorial hero */}
      <motion.div
        style={{ y: imageY }}
        className="absolute inset-x-0 -top-6 -bottom-6"
      >
        <SafeImage
          src="/images/hero-kigezi-highlands.jpg"
          alt="Terraced green hillsides and smallholder farms in Kabale District, Kigezi highlands of Uganda at golden hour"
          priority
          className="h-full w-full object-cover object-[center_45%]"
        />
      </motion.div>

      {/* Measured forest-tinted contrast scrim */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-r from-forest-deep/88 via-forest-deep/52 to-black/20"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-t from-forest-deep/82 via-transparent to-forest-deep/15"
      />

      <div className="relative z-10 mx-auto w-full max-w-[1440px] px-4 pt-28 pb-10 sm:px-6 lg:px-8 lg:pb-16">
        <div className="max-w-3xl">
          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: EASE }}
            className="text-xs font-semibold uppercase tracking-[0.14em] text-gold"
          >
            Kabale, Uganda · Greater Kigezi Region
          </motion.p>

          <motion.h1
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.05, ease: EASE }}
            className="mt-4 font-display text-[clamp(2.5rem,5.2vw,4.75rem)] font-medium leading-[1.06] tracking-[-0.035em] text-ivory"
          >
            Discover What Kigezi Grows, Makes and Offers.
          </motion.h1>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1, ease: EASE }}
            className="mt-5 max-w-xl text-base leading-relaxed text-ivory/85 sm:text-lg"
          >
            Explore local produce, discover trusted businesses and connect directly with the people powering Kigezi&apos;s economy.
          </motion.p>

          <motion.form
            action="/marketplace"
            method="GET"
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.16, ease: EASE }}
            className="mt-7 flex max-w-2xl flex-col gap-0 bg-ivory p-1.5 sm:flex-row sm:items-center"
          >
            <div className="relative flex-1">
              <Search
                className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted"
                aria-hidden="true"
              />
              <input
                type="search"
                name="search"
                placeholder="Search Irish potatoes, beans, honey, tomatoes..."
                aria-label="Search Kigezi MarketLink marketplace"
                className="h-12 w-full bg-transparent pl-10 pr-3 text-sm text-ink placeholder:text-muted/85 focus:outline-none"
              />
            </div>
            <button
              type="submit"
              className={buttonClasses({
                variant: 'primary',
                size: 'lg',
                className: 'h-12 w-full sm:w-auto px-7',
              })}
            >
              Search
            </button>
          </motion.form>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.22, ease: EASE }}
            className="mt-6 flex flex-wrap items-center gap-3"
          >
            <Link
              href="/marketplace"
              className={buttonClasses({ variant: 'gold', size: 'lg' })}
            >
              Explore Marketplace
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
            <Link
              href="/businesses"
              className={buttonClasses({ variant: 'inverse', size: 'lg' })}
            >
              Discover Businesses
            </Link>
          </motion.div>
        </div>

        {/* Durable-style hairline-topped bottom strip */}
        <div className="mt-12 grid gap-4 border-t border-ivory/35 pt-5 text-xs text-ivory/85 sm:grid-cols-3 sm:gap-8">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1">
            <span className="font-semibold text-ivory">Browse categories:</span>
            {quickCategories.length > 0 ? (
              quickCategories.slice(0, 3).map((cat, idx) => (
                <span key={cat.slug} className="inline-flex items-center gap-2.5">
                  <Link
                    href={`/marketplace?category=${encodeURIComponent(cat.slug)}`}
                    className="editorial-link text-ivory hover:text-gold"
                  >
                    {cat.name}
                  </Link>
                  {idx < Math.min(quickCategories.length, 3) - 1 && (
                    <span aria-hidden="true" className="text-ivory/40">·</span>
                  )}
                </span>
              ))
            ) : (
              <span>Produce, staples &amp; farm inputs</span>
            )}
          </div>
          <p className="sm:text-center">
            Priced in Ugandan Shillings (UGX)
          </p>
          <p className="sm:text-right">
            Kabale · Rubanda · Rukiga · Kisoro · Kanungu · Rukungiri
          </p>
        </div>
      </div>
    </section>
  );
}
