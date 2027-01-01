'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils/format';
import { useLanguage } from '@/i18n/useLanguage';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { LanguageSelector } from '@/components/layout/LanguageSelector';
import { buttonClasses } from '@/components/ui/Button';

interface SiteHeaderProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
  contactPhone?: string | null;
}

export function SiteHeader({ isAuthenticated, isAdmin, contactPhone }: SiteHeaderProps) {
  const pathname = usePathname();
  const { t } = useLanguage();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  const primaryNav = [
    { href: '/marketplace', label: t('nav.marketplace') },
    { href: '/businesses', label: t('nav.businessDirectory') },
    { href: '/advertising', label: t('nav.advertise') },
    { href: '/ask-kigezi', label: t('nav.kigeziAi') },
    { href: '/about', label: t('nav.about') },
  ];

  const mobileNav = [
    { href: '/', label: t('nav.home') },
    { href: '/marketplace', label: t('nav.marketplace') },
    { href: '/businesses', label: t('nav.businessDirectory') },
    { href: '/advertising', label: t('nav.advertise') },
    { href: '/ask-kigezi', label: t('nav.askKigeziAi') },
    { href: '/dashboard/seller', label: t('nav.sellWithUs') },
    { href: '/about', label: t('nav.about') },
    { href: '/contact', label: t('nav.contact') },
  ];

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  return (
    <header
      className={cn(
        'sticky top-0 z-40 transition-[background-color,box-shadow,border-color] duration-200',
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-line shadow-[var(--shadow-header)]'
          : 'bg-ivory border-b border-line/70'
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 md:h-[84px] lg:gap-6 lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-raspberry shrink-0"
          aria-label={`${t('common.brandName')} ${t('nav.home')}`}
        >
          <BrandLogo tone="dark" size="header" priority alt={t('extraLabels.brandLogoAlt')} />
        </Link>

        <nav
          aria-label={t('extraLabels.primaryNavAria')}
          className="hidden lg:flex items-center gap-6 xl:gap-7 text-[13px] font-bold text-ink"
        >
          {primaryNav.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'editorial-link transition-colors duration-150 hover:text-raspberry whitespace-nowrap shrink-0',
                  active && 'text-raspberry'
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="header-active-indicator"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-raspberry"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2.5 lg:gap-3 shrink-0">
          {contactPhone && (
            <a
              href={`tel:${contactPhone}`}
              className="hidden 2xl:inline-flex items-center text-[13px] font-bold text-ink tabular-nums hover:text-raspberry transition-colors whitespace-nowrap shrink-0 mr-1"
            >
              {contactPhone}
            </a>
          )}

          <LanguageSelector variant="header" className="hidden sm:block" />

          {isAuthenticated ? (
            <Link
              href={isAdmin ? '/admin' : '/dashboard'}
              className={buttonClasses({
                variant: 'primary',
                size: 'sm',
                className: 'hidden sm:inline-flex h-11 px-4 lg:px-5 text-[13px]',
              })}
            >
              <span>{isAdmin ? t('nav.adminPanel') : t('nav.dashboard')}</span>
              <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className={buttonClasses({
                  variant: 'outline',
                  size: 'sm',
                  className: 'hidden sm:inline-flex h-11 px-3.5 lg:px-4 text-[13px]',
                })}
              >
                {t('nav.signIn')}
              </Link>
              <Link
                href="/contact"
                className={buttonClasses({
                  variant: 'primary',
                  size: 'sm',
                  className: 'hidden md:inline-flex h-11 px-4 lg:px-5 text-[13px]',
                })}
              >
                <span>{t('nav.bookConversation')}</span>
                <ArrowUpRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? t('nav.closeMenu') : t('nav.openMenu')}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-line text-ink transition-colors hover:bg-cream lg:hidden cursor-pointer"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            aria-label={t('extraLabels.mobileNavAria')}
            className="border-t border-line bg-white lg:hidden"
          >
            <div className="mx-auto flex max-w-[1440px] flex-col divide-y divide-line px-4 py-2">
              <div className="flex items-center justify-between gap-3 py-3">
                <div className="flex items-center gap-3 min-w-0">
                  <BrandLogo tone="dark" size="mobile" alt={t('extraLabels.brandLogoAlt')} />
                  <span className="text-xs font-semibold text-muted truncate">
                    {t('common.taglineShort')}
                  </span>
                </div>
              </div>

              <div className="py-3">
                <LanguageSelector variant="mobile" />
              </div>

              {mobileNav.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      'flex h-12 items-center text-sm font-bold transition-colors',
                      active ? 'text-raspberry' : 'text-ink hover:text-raspberry'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              {contactPhone && (
                <a
                  href={`tel:${contactPhone}`}
                  className="flex h-12 items-center font-mono text-sm font-bold text-ink tabular-nums"
                >
                  {contactPhone}
                </a>
              )}

              <div className="flex flex-col gap-2.5 py-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className={buttonClasses({ variant: 'primary', size: 'md', className: 'w-full' })}
                    >
                      {t('nav.openDashboard')}
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className={buttonClasses({ variant: 'outline', size: 'md', className: 'w-full' })}
                      >
                        {t('nav.adminPanel')}
                      </Link>
                    )}
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2.5">
                    <Link
                      href="/auth/login"
                      onClick={() => setMenuOpen(false)}
                      className={buttonClasses({ variant: 'outline', size: 'md', className: 'w-full' })}
                    >
                      {t('nav.signIn')}
                    </Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setMenuOpen(false)}
                      className={buttonClasses({ variant: 'primary', size: 'md', className: 'w-full' })}
                    >
                      {t('nav.register')}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
