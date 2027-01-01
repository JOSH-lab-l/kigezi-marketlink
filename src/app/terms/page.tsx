import type { Metadata } from 'next';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('meta.termsTitle'),
    description: t('meta.termsDescription'),
  };
}

export default async function TermsPage() {
  const { t } = await getServerI18n();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-ink">{t('terms.title')}</h1>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">{t('terms.listingsTitle')}</h2>
        <p>{t('terms.listingsBody')}</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">{t('terms.ordersTitle')}</h2>
        <p>{t('terms.ordersBody')}</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">{t('terms.adsTitle')}</h2>
        <p>{t('terms.adsBody')}</p>
      </section>
    </div>
  );
}
