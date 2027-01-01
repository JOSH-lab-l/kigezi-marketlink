'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { AppRole } from '@/types/database';
import { cn } from '@/lib/utils/format';
import { SignOutButton } from '@/components/dashboard/SignOutButton';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { useLanguage } from '@/i18n/useLanguage';

interface DashboardShellProps {
  roles: AppRole[];
  children: React.ReactNode;
}

export function DashboardShell({ roles, children }: DashboardShellProps) {
  const { t } = useLanguage();
  const pathname = usePathname();
  const isAdmin = roles.includes('admin');

  const navItems = [
    { href: '/dashboard', label: t('dashboard.overview') },
    { href: '/dashboard/seller', label: t('dashboard.sellerStudio') },
    { href: '/dashboard/business', label: t('dashboard.myBusiness') },
    { href: '/dashboard/profile', label: t('dashboard.profileSettings') },
    ...(isAdmin ? [{ href: '/admin', label: t('dashboard.adminConsole') }] : []),
  ];

  return (
    <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12 lg:px-8">
      <aside className="lg:col-span-3">
        <div className="rounded-xl border border-line bg-white p-4">
          <div className="mb-3 flex flex-col items-start gap-2 border-b border-line px-2 pb-3">
            <Link href="/" aria-label={t('common.brandName')}>
              <BrandLogo tone="dark" size="dashboard" alt={t('extraLabels.brandLogoAlt')} />
            </Link>
            <p className="text-xs font-semibold text-muted">{t('dashboard.workspace')}</p>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                    active
                      ? 'bg-raspberry text-white'
                      : 'text-ink hover:bg-cream hover:text-raspberry'
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
          <div className="mt-4 border-t border-line pt-3">
            <SignOutButton />
          </div>
        </div>
      </aside>
      <div className="min-w-0 lg:col-span-9">{children}</div>
    </div>
  );
}
