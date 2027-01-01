'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { cn } from '@/lib/utils/format';

interface SiteHeaderProps {
  isAuthenticated: boolean;
  isAdmin: boolean;
}

const PRIMARY_NAV = [
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/businesses', label: 'Businesses' },
  { href: '/advertising', label: 'Advertising' },
  { href: '/ask-kigezi', label: 'Kigezi AI' },
  { href: '/about', label: 'About' },
];

const MOBILE_NAV = [
  { href: '/', label: 'Home' },
  { href: '/marketplace', label: 'Marketplace' },
  { href: '/businesses', label: 'Businesses' },
  { href: '/dashboard/seller', label: 'Sell with us' },
  { href: '/advertising', label: 'Advertising' },
  { href: '/ask-kigezi', label: 'Ask Kigezi AI' },
  { href: '/about', label: 'About' },
  { href: '/contact', label: 'Contact' },
];

export function SiteHeader({ isAuthenticated, isAdmin }: SiteHeaderProps) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-8 px-4 sm:px-6 lg:px-8">
        <Link
          href="/"
          className="font-display text-lg font-bold tracking-tight text-forest whitespace-nowrap shrink-0"
        >
          Kigezi MarketLink
        </Link>

        <nav
          aria-label="Primary"
          className="hidden md:flex items-center gap-6 text-sm font-medium text-muted"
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
                  'relative py-1 transition-colors hover:text-forest whitespace-nowrap shrink-0',
                  active && 'text-forest font-semibold'
                )}
              >
                {item.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[1.35rem] h-0.5 bg-forest" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3 shrink-0">
          {isAuthenticated ? (
            <Link
              href={isAdmin ? '/admin' : '/dashboard'}
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-forest-deep whitespace-nowrap shrink-0"
            >
              {isAdmin ? 'Admin' : 'Dashboard'}
            </Link>
          ) : (
            <Link
              href="/auth/login"
              className="hidden sm:inline-flex items-center justify-center rounded-lg bg-forest px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-forest-deep whitespace-nowrap shrink-0"
            >
              Sign in
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
            aria-expanded={menuOpen}
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-line text-forest transition-colors hover:bg-cream md:hidden"
          >
            {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
            aria-label="Mobile"
            className="border-t border-line bg-white md:hidden"
          >
            <div className="mx-auto flex max-w-7xl flex-col gap-1 px-4 py-4">
              {MOBILE_NAV.map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMenuOpen(false)}
                  className={cn(
                    'rounded-lg px-3 py-2.5 text-sm font-medium transition-colors',
                    pathname === item.href
                      ? 'bg-cream text-forest font-semibold'
                      : 'text-ink hover:bg-cream'
                  )}
                >
                  {item.label}
                </Link>
              ))}
              <div className="mt-2 flex flex-col gap-2 border-t border-line pt-3">
                {isAuthenticated ? (
                  <>
                    <Link
                      href="/dashboard"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-forest px-4 text-sm font-semibold text-white"
                    >
                      Open Dashboard
                    </Link>
                    {isAdmin && (
                      <Link
                        href="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="inline-flex h-11 items-center justify-center rounded-lg border border-forest px-4 text-sm font-semibold text-forest"
                      >
                        Admin Panel
                      </Link>
                    )}
                  </>
                ) : (
                  <>
                    <Link
                      href="/auth/login"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex h-11 items-center justify-center rounded-lg border border-line px-4 text-sm font-semibold text-forest"
                    >
                      Login
                    </Link>
                    <Link
                      href="/auth/register"
                      onClick={() => setMenuOpen(false)}
                      className="inline-flex h-11 items-center justify-center rounded-lg bg-forest px-4 text-sm font-semibold text-white"
                    >
                      Register
                    </Link>
                  </>
                )}
              </div>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
