'use client';

import Link from 'next/link';
import { useLanguage } from '@/i18n/useLanguage';

interface DemoBannerProps {
  source: 'supabase' | 'demo';
  context?: string;
  contextVariant?: 'default' | 'ai';
}

export function DemoBanner({
  source,
  context,
  contextVariant = 'default',
}: DemoBannerProps) {
  const { t } = useLanguage();
  if (source !== 'demo') return null;

  const message =
    contextVariant === 'ai'
      ? t('demoBanner.aiContext')
      : context || t('demoBanner.defaultContext');

  return (
    <div className="border-b border-gold/40 bg-cream px-4 py-2.5 text-center text-xs text-ink sm:text-sm">
      <span className="font-semibold text-raspberry">{t('demoBanner.badge')}</span>{' '}
      {message}{' '}
      <Link
        href="/about#setup"
        className="font-medium text-raspberry underline underline-offset-4 hover:text-raspberry-deep"
      >
        {t('demoBanner.setupGuide')}
      </Link>
    </div>
  );
}
