import type { Metadata } from 'next';
import { KigeziAiChat } from '@/components/ai/KigeziAiChat';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { DemoBanner } from '@/components/ui/DemoBanner';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('ai.title'),
    description: t('ai.pageDesc'),
  };
}

export default async function AskKigeziPage() {
  const { t } = await getServerI18n();
  const source = isSupabaseConfigured() ? 'supabase' : 'demo';

  return (
    <div>
      <DemoBanner source={source} contextVariant="ai" />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            {t('ai.title')}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            {t('ai.pageDesc')}
          </p>
        </div>

        <KigeziAiChat />
      </div>
    </div>
  );
}
