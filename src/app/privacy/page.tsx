import type { Metadata } from 'next';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('meta.privacyTitle'),
    description: t('meta.privacyDescription'),
  };
}

export default async function PrivacyPage() {
  const { t } = await getServerI18n();

  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-ink">{t('privacy.title')}</h1>
      <p className="text-sm leading-relaxed text-muted">{t('privacy.intro')}</p>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">{t('privacy.dataTitle')}</h2>
        <p>{t('privacy.dataBody')}</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">{t('privacy.aiTitle')}</h2>
        <p>{t('privacy.aiBody')}</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">{t('privacy.accessTitle')}</h2>
        <p>{t('privacy.accessBody')}</p>
      </section>
    </div>
  );
}
