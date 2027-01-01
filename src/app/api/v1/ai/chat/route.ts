import { NextRequest, NextResponse } from 'next/server';
import { generateKigeziAiResponse } from '@/lib/ai/gemini';
import { getBusinesses, getProducts } from '@/lib/services/marketplace';
import { isGeminiConfigured } from '@/lib/supabase/config';
import { checkRateLimit, getClientIp } from '@/lib/utils/rate-limit';
import { aiChatSchema } from '@/lib/validation/schemas';

const STOP_WORDS = new Set([
  'where', 'can', 'find', 'buy', 'need', 'want', 'show', 'me', 'the', 'for', 'and',
  'with', 'from', 'near', 'around', 'selling', 'sellers', 'suppliers', 'farmers',
  'which', 'have', 'fresh', 'some', 'bags', 'bag', 'kgs', 'kg', 'in', 'of', 'to', 'a', 'an', 'is', 'are',
]);

function extractSearchTerms(question: string): string {
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
  return words[0] || '';
}

function extractDistrict(question: string): string | undefined {
  const q = question.toLowerCase();
  const districts = ['kabale', 'rubanda', 'rukiga', 'kisoro', 'kanungu', 'rukungiri'];
  return districts.find((d) => q.includes(d));
}

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`kigezi-ai:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many requests to Kigezi AI. Please pause a moment and try again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = aiChatSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please enter a valid question (2–500 characters).' },
      { status: 400 }
    );
  }

  const term = extractSearchTerms(parsed.data.message);
  const district = extractDistrict(parsed.data.message);

  // Always retrieve real authorized marketplace & directory context first
  const [matchedProducts, fallbackProducts, matchedBusinesses] = await Promise.all([
    getProducts({ search: term, district, pageSize: 6 }),
    getProducts({ district, pageSize: 8 }),
    getBusinesses({ search: term, district }),
  ]);

  const products =
    matchedProducts.items.length > 0 ? matchedProducts.items : fallbackProducts.items.slice(0, 6);
  const businesses = matchedBusinesses.items.slice(0, 4);
  const source = matchedProducts.source;

  if (!isGeminiConfigured()) {
    return NextResponse.json(
      {
        error:
          'Kigezi AI requires GEMINI_API_KEY to be configured on the server. Matching catalog items are still shown below.',
        code: 'GEMINI_NOT_CONFIGURED',
        source,
        matchedProducts: matchedProducts.items.slice(0, 4),
        matchedBusinesses: businesses,
      },
      { status: 503 }
    );
  }

  try {
    const result = await generateKigeziAiResponse({
      question: parsed.data.message,
      history: parsed.data.history,
      grounding: { products, businesses, source },
    });

    return NextResponse.json({
      answer: result.answer,
      model: result.model,
      source,
      matchedProducts: matchedProducts.items.length > 0 ? matchedProducts.items.slice(0, 4) : [],
      matchedBusinesses: businesses,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/v1/ai/chat]', msg);
    return NextResponse.json(
      {
        error: 'Kigezi AI could not complete your request right now. Please try again shortly.',
        source,
        matchedProducts: matchedProducts.items.slice(0, 4),
        matchedBusinesses: businesses,
      },
      { status: 502 }
    );
  }
}
