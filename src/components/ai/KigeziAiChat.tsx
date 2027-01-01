'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send } from 'lucide-react';
import type { Business, Product } from '@/types/database';
import { formatUGX } from '@/lib/utils/format';
import { KigeziAiAvatar } from '@/components/ai/KigeziAiAvatar';
import { useLanguage } from '@/i18n/useLanguage';
import { getBusinessCategoryLabel } from '@/i18n/translate';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  products?: Product[];
  businesses?: Business[];
  source?: 'supabase' | 'demo';
  isError?: boolean;
}

export function KigeziAiChat() {
  const { locale, t } = useLanguage();
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content: '',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  const suggestedQuestions = [
    t('ai.suggested1'),
    t('ai.suggested2'),
    t('ai.suggested3'),
    t('ai.suggested4'),
    t('ai.suggested5'),
  ];

  async function sendQuestion(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: 'user',
      content: trimmed,
    };

    const nextHistory = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-6)
      .map((m) => ({ role: m.role, content: m.content }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/v1/ai/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: trimmed, locale, history: nextHistory }),
      });
      const json = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            content: json.error || t('ai.unavailableError'),
            products: Array.isArray(json.matchedProducts) ? json.matchedProducts : [],
            businesses: Array.isArray(json.matchedBusinesses) ? json.matchedBusinesses : [],
            source: json.source,
            isError: true,
          },
        ]);
      } else {
        setMessages((prev) => [
          ...prev,
          {
            id: `a-${Date.now()}`,
            role: 'assistant',
            content: json.answer,
            products: Array.isArray(json.matchedProducts) ? json.matchedProducts : [],
            businesses: Array.isArray(json.matchedBusinesses) ? json.matchedBusinesses : [],
            source: json.source,
          },
        ]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          content: t('ai.networkError'),
          isError: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="grid gap-8 lg:grid-cols-12">
      <aside className="space-y-5 lg:col-span-4">
        <div className="overflow-hidden rounded-xl border border-line bg-stone p-5 text-center sm:p-6">
          <div className="flex justify-center">
            <KigeziAiAvatar size="welcome" priority />
          </div>
          <h2 className="mt-4 font-display text-xl font-bold text-ink">{t('ai.sidebarTitle')}</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            {t('ai.sidebarDesc')}
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted">{t('ai.tryAsking')}</p>
          <div className="flex flex-col gap-2">
            {suggestedQuestions.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                disabled={loading}
                className="rounded-lg border border-line bg-white px-3.5 py-2.5 text-left text-sm text-ink transition-colors hover:border-raspberry hover:bg-cream/60 disabled:opacity-50 cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <section className="flex min-h-[540px] flex-col overflow-hidden rounded-xl border border-line bg-white lg:col-span-8">
        <div className="flex items-center justify-between gap-3 border-b border-line bg-ink px-4 py-3.5 text-ivory sm:px-6">
          <div className="flex min-w-0 items-center gap-3">
            <KigeziAiAvatar size="header" priority />
            <div className="min-w-0">
              <p className="truncate font-display text-sm font-semibold text-white sm:text-base">
                {t('ai.headerTitle')}
              </p>
              <p className="truncate text-xs text-ivory/75">
                {t('ai.headerSubtitle')}
              </p>
            </div>
          </div>
          <span className="hidden shrink-0 border border-gold/40 bg-gold/10 px-2.5 py-1 font-mono text-[11px] font-medium text-gold sm:inline-flex">
            {t('ai.liveCatalogBadge')}
          </span>
        </div>

        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-6">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={
                  msg.role === 'user'
                    ? 'flex justify-end'
                    : 'flex items-start justify-start gap-2.5 sm:gap-3'
                }
              >
                {msg.role === 'assistant' && (
                  <KigeziAiAvatar size="message" className="mt-0.5" />
                )}
                <div
                  className={
                    msg.role === 'user'
                      ? 'max-w-[85%] rounded-xl bg-raspberry px-4 py-3 text-sm leading-relaxed text-white'
                      : 'min-w-0 max-w-[calc(100%-3rem)] space-y-3 rounded-xl border border-line bg-stone/65 px-4 py-3 text-sm leading-relaxed text-ink sm:max-w-[86%]'
                  }
                >
                  <p className="whitespace-pre-line">
                    {msg.id === 'welcome' ? t('ai.welcomeMessage') : msg.content}
                  </p>

                  {msg.products && msg.products.length > 0 && (
                    <div className="space-y-2 border-t border-line pt-3">
                      <p className="text-xs font-semibold text-muted">
                        {msg.source === 'demo'
                          ? t('ai.matchingListingsDemo')
                          : t('ai.matchingListings')}
                      </p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {msg.products.map((p) => (
                          <Link
                            key={p.id}
                            href={`/products/${p.slug}`}
                            className="rounded-lg border border-line bg-white p-3 transition-colors hover:border-raspberry"
                          >
                            <p className="font-semibold text-ink line-clamp-1">{p.name}</p>
                            <p className="mt-0.5 font-mono text-xs text-raspberry tabular-nums">
                              {formatUGX(p.price)} / {p.unit}
                            </p>
                            <p className="mt-0.5 text-xs text-muted">
                              {p.location?.town || t('common.kigeziRegion')} · {t('ai.availShort', { count: p.available_quantity })}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.businesses && msg.businesses.length > 0 && (
                    <div className="space-y-2 border-t border-line pt-3">
                      <p className="text-xs font-semibold text-muted">{t('ai.matchingBusinesses')}</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {msg.businesses.map((b) => (
                          <Link
                            key={b.id}
                            href={`/businesses/${b.slug}`}
                            className="rounded-lg border border-line bg-white p-3 transition-colors hover:border-raspberry"
                          >
                            <p className="font-semibold text-ink line-clamp-1">{b.name}</p>
                            <p className="mt-0.5 text-xs text-muted">
                              {getBusinessCategoryLabel(locale, b.category)} · {b.location?.town || t('common.kigeziRegion')}
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>

          {loading && (
            <div className="flex items-start justify-start gap-2.5 sm:gap-3">
              <KigeziAiAvatar size="message" className="mt-0.5" />
              <div className="rounded-xl border border-line bg-stone/65 px-4 py-3 text-sm text-muted">
                {t('ai.loading')}
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="flex gap-2 border-t border-line bg-ivory/40 p-3.5 sm:p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={t('ai.inputPlaceholder')}
            aria-label={t('ai.inputAria')}
            maxLength={500}
            className="h-11 min-w-0 flex-1 rounded-lg border border-line bg-white px-3.5 text-sm text-ink placeholder:text-muted focus:border-raspberry focus:outline-none sm:px-4"
          />
          <button
            type="submit"
            disabled={loading || input.trim().length < 2}
            className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-lg bg-raspberry px-4 text-sm font-semibold text-white transition-colors hover:bg-raspberry-deep disabled:opacity-50 sm:px-5 cursor-pointer"
          >
            <Send className="h-4 w-4" aria-hidden="true" />
            {t('ai.askButton')}
          </button>
        </form>
      </section>
    </div>
  );
}
