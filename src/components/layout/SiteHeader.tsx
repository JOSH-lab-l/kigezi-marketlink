'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils/format';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { buttonClasses } from '@/components/ui/Button';

interface SiteHeaderProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const PRIMARY_NAV = [
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/businesses', label: 'Business directory' },
  { href: '/advertising', label: 'Advertise' },
  { href: '/ask-kigezi', label: 'Kigezi AI' },
  { href: '/about', label: 'About' },
];

const MOBILE_NAV = [
  { href: '/', label: 'Home' },
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/businesses', label: 'Business directory' },
  { href: '/advertising', label: 'Advertise' },
  { href: '/ask-kigezi', label: 'Ask Kigezi AI' },
  { href: '/dashboard/seller', label: 'Sell with us' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader({ isAuthenticated, isAdmin }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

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
        'sticky top-0 z-40 transition-all duration-200',
        scrolled
          ? 'bg-ivory/95 backdrop-blur-md border-b border-line'
          : 'bg-ivory border-b border-line/80'
      )}
    >
      <div className="mx-auto flex h-[72px] max-w-[1440px] items-center justify-between gap-6 px-4 sm:px-6 md:h-[84px] lg:px-8">
        <Link
          href="/"
          className="inline-flex items-center focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-forest"
          aria-label="Kigezi MarketLink Home"
        >
          <BrandLogo tone="dark" size="header" priority />
        </Link>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-7 text-[13px] font-semibold text-ink/80"
        >
          {PRIMARY_NAV.map((item) => {
            const active =
              pathname === item.href ||
              (item.href !== '/' && pathname.startsWith(`${item.href}/`));
            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'editorial-link transition-colors duration-150 hover:text-forest whitespace-nowrap shrink-0',
                  active && 'text-forest'
                )}
              >
                {item.label}
                {active && (
                  <motion.span
                    layoutId="header-active-indicator"
                    transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-x-0 bottom-0 h-[1.5px] bg-forest"
                  />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-4 shrink-0">
          {isAuthenticated ? (
            <Link
              href={isAdmin ? '/admin' : '/dashboard'}
              className={buttonClasses({
                variant: 'primary',
                size: 'sm',
                className: 'hidden sm:inline-flex h-10 px-5 text-[13px]',
              })}
            >
              {isAdmin ? 'Admin panel' : 'Dashboard'}
            </Link>
          ) : (
            <>
              <Link
                href="/auth/login"
                className="editorial-link hidden lg:inline-flex text-[13px] font-semibold text-ink hover:text-forest whitespace-nowrap shrink-0"
              >
                Login
              </Link>
              <Link
                href="/auth/register"
                className={buttonClasses({
                  variant: 'primary',
                  size: 'sm',
                  className: 'hidden sm:inline-flex h-10 px-5 text-[13px]',
                })}
              >
                Register
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-none border border-line text-ink transition-colors hover:bg-stone md:hidden cursor-pointer"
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
            aria-label="Mobile"
            className="border-t border-line bg-ivory md:hidden"
          >
            <div className="mx-auto flex max-w-[1440px] flex-col divide-y divide-line/70 px-4 py-2">
              <div className="flex items-center gap-3 py-3">
                <BrandLogo tone="dark" size="mobile" />
                <span className="text-xs font-semibold text-muted">
                  Local Markets · Smarter Futures
                </span>
              </div>
              {MOBILE_NAV.map((item) => {
                const active =
                  pathname === item.href ||
                  (item.href !== '/' && pathname.startsWith(`${item.href}/`));
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className={cn(
                      'flex h-12 items-center text-sm font-semibold transition-colors',
                      active ? 'text-forest' : 'text-ink hover:text-forest'
                    )}
                  >
                    {item.label}
                  </Link>
                );
              })}

              <div className="flex flex-col gap-2.5 py-4">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className={buttonClasses({ variant: 'primary', size: 'md', className: 'w-full' })}
                    >
                      Open Dashboard
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className={buttonClasses({ variant: 'outline', size: 'md', className: 'w-full' })}
                      >
                        Admin Panel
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
                      Login
                    </Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setMenuOpen(false)}
                      className={buttonClasses({ variant: 'primary', size: 'md', className: 'w-full' })}
                    >
                      Register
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
