import type { Metadata } from 'next';
import { KigeziAiChat } from '@/components/ai/KigeziAiChat';
import { isSupabaseConfigured } from '@/lib/supabase/config';
import { DemoBanner } from '@/components/ui/DemoBanner';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Ask Kigezi AI',
  description:
    'Ask Kigezi AI where to buy Irish potatoes, beans, tomatoes, honey, or locate businesses in Kabale and Kigezi.',
};

export default function AskKigeziPage() {
  const source = isSupabaseConfigured() ? 'supabase' : 'demo';

  return (
    <div>
      <DemoBanner
        source={source}
        context="Kigezi AI answers from the current demonstration catalog until Supabase is connected, and requires GEMINI_API_KEY on the server."
      />
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="mb-8">
          <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Ask Kigezi AI
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-muted sm:text-base">
            Find produce suppliers, compare UGX prices, and discover businesses near Kabale Town using real marketplace data.
          </p>
        </div>

        <KigeziAiChat />
      </div>
    </div>
  );
}
