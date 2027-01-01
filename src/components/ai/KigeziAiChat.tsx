'use client';

import Link from 'next/link';
import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Send } from 'lucide-react';
import type { Business, Product } from '@/types/database';
import { formatUGX } from '@/lib/utils/format';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  products?: Product[];
  businesses?: Business[];
  source?: 'supabase' | 'demo';
  isError?: boolean;
}

const SUGGESTED_QUESTIONS = [
  'Where can I buy 10 bags of Irish potatoes in Kabale?',
  'Find farmers selling beans.',
  'Which suppliers have fresh tomatoes?',
  'Find businesses near Kabale town.',
  'I need raw honey in bulk.',
];

export function KigeziAiChat() {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      content:
        'Muraho! I am Kigezi AI. Ask me about available agricultural produce, prices in UGX, or local businesses around Kabale and the greater Kigezi region. I only recommend listings pulled from the marketplace database.',
    },
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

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
        body: JSON.stringify({ message: trimmed, history: nextHistory }),
      });
      const json = await res.json();

      if (!res.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: `e-${Date.now()}`,
            role: 'assistant',
            content:
              json.error ||
              'Kigezi AI is temporarily unavailable. You can still browse matching listings below.',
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
          content: 'Network error while reaching Kigezi AI. Please check your connection and try again.',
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
        <div className="overflow-hidden rounded-xl border border-line bg-cream p-5 text-center">
          <img
            src="/illustrations/kigezi-ai-mascot.jpg"
            alt="Kigezi AI friendly green sprout mascot holding a harvest basket"
            className="mx-auto h-44 w-44 rounded-xl object-cover"
          />
          <h2 className="mt-4 font-display text-xl font-bold text-raspberry">Kigezi AI</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-muted">
            Powered by Google Gemini and grounded directly in Kigezi MarketLink listings. Never invents prices or sellers.
          </p>
        </div>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-muted">Try asking</p>
          <div className="flex flex-col gap-2">
            {SUGGESTED_QUESTIONS.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => sendQuestion(q)}
                disabled={loading}
                className="rounded-lg border border-line bg-white px-3.5 py-2.5 text-left text-sm text-ink transition-colors hover:border-raspberry hover:bg-cream/60 disabled:opacity-50"
              >
                {q}
              </button>
            ))}
          </div>
        </div>
      </aside>

      <section className="flex flex-col rounded-xl border border-line bg-white lg:col-span-8 min-h-[540px]">
        <div className="flex-1 space-y-5 overflow-y-auto p-5 sm:p-6">
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                className={msg.role === 'user' ? 'flex justify-end' : 'flex justify-start'}
              >
                <div
                  className={
                    msg.role === 'user'
                      ? 'max-w-[85%] rounded-xl bg-raspberry px-4 py-3 text-sm leading-relaxed text-white'
                      : 'max-w-[92%] space-y-3 rounded-xl border border-line bg-cream/40 px-4 py-3 text-sm leading-relaxed text-ink'
                  }
                >
                  <p className="whitespace-pre-line">{msg.content}</p>

                  {msg.products && msg.products.length > 0 && (
                    <div className="space-y-2 border-t border-line pt-3">
                      <p className="text-xs font-semibold text-muted">
                        Matching listings {msg.source === 'demo' ? '· Demo catalog' : ''}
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
                              {p.location?.town || 'Kigezi'} · {p.available_quantity} avail.
                            </p>
                          </Link>
                        ))}
                      </div>
                    </div>
                  )}

                  {msg.businesses && msg.businesses.length > 0 && (
                    <div className="space-y-2 border-t border-line pt-3">
                      <p className="text-xs font-semibold text-muted">Matching local businesses</p>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {msg.businesses.map((b) => (
                          <Link
                            key={b.id}
                            href={`/businesses/${b.slug}`}
                            className="rounded-lg border border-line bg-white p-3 transition-colors hover:border-raspberry"
                          >
                            <p className="font-semibold text-ink line-clamp-1">{b.name}</p>
                            <p className="mt-0.5 text-xs text-muted">
                              {b.category.replace(/_/g, ' ')} · {b.location?.town || 'Kigezi'}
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
            <div className="flex justify-start">
              <div className="rounded-xl border border-line bg-cream/40 px-4 py-3 text-sm text-muted">
                Searching Kigezi MarketLink listings…
              </div>
            </div>
          )}
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            sendQuestion(input);
          }}
          className="flex gap-2 border-t border-line p-4"
        >
          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about produce, bulk quantities, or businesses in Kabale..."
            aria-label="Ask Kigezi AI a question"
            maxLength={500}
            className="h-11 flex-1 rounded-lg border border-line bg-white px-4 text-sm text-ink placeholder:text-muted focus:border-raspberry focus:outline-none"
          />
          <button
            type="submit"
            disabled={loading || input.trim().length < 2}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-raspberry px-5 text-sm font-semibold text-white transition-colors hover:bg-ink disabled:opacity-50"
          >
            <Send className="h-4 w-4" />
            Ask
          </button>
        </form>
      </section>
    </div>
  );
}
