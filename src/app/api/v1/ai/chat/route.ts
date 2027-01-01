import { NextRequest, NextResponse } from 'next/server';
import { generateKigeziAiResponse } from '@/lib/ai/gemini';
import { getBusinesses, getProducts } from '@/lib/services/marketplace';
import { isGeminiConfigured } from '@/lib/supabase/config';
import { checkRateLimit, getClientIp } from '@/lib/utils/rate-limit';
import { aiChatSchema } from '@/lib/validation/schemas';
import { LOCALE_COOKIE_NAME, normalizeLocale, type SupportedLocale } from '@/i18n/config';
import { translate } from '@/i18n/translate';

const STOP_WORDS = new Set([
  'where', 'can', 'find', 'buy', 'need', 'want', 'show', 'me', 'the', 'for', 'and',
  'with', 'from', 'near', 'around', 'selling', 'sellers', 'suppliers', 'farmers',
  'which', 'have', 'fresh', 'some', 'bags', 'bag', 'kgs', 'kg', 'in', 'of', 'to', 'a', 'an', 'is', 'are',
  'niiha', 'ahu', 'naakugura', 'ebigunira', 'omuri', 'ninyenda', 'abahingi', 'abarikuguza',
  'nibooha', 'abatunzi', 'abaine', 'mbisi', 'zoora', 'haihi', 'tawuni', 'bwa', 'buringi',
  'ninkwenda', 'kuruga', 'aha', 'omu', 'kugura', 'ebintu', 'bya', 'ya', 'za', 'na',
]);

const RUKIGA_CATALOG_ALIASES: Record<string, string> = {
  ebirayi: 'potato',
  ebishimbo: 'bean',
  ebicoori: 'maize',
  enyanya: 'tomato',
  emboga: 'cabbage',
  obwoki: 'honey',
  emwanyi: 'coffee',
  ebitookye: 'matooke',
  amata: 'milk',
  engano: 'wheat',
  obuvakedo: 'avocado',
  obushubuzi: 'business',
  hoteeri: 'hotel',
  ekiriirwamu: 'restaurant',
  eduka: 'shop',
  emibazi: 'inputs',
};

function extractSearchTerms(question: string): string {
  const words = question
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));

  for (const word of words) {
    if (RUKIGA_CATALOG_ALIASES[word]) {
      return RUKIGA_CATALOG_ALIASES[word];
    }
  }
  return words[0] || '';
}

function extractDistrict(question: string): string | undefined {
  const q = question.toLowerCase();
  const districts = ['kabale', 'rubanda', 'rukiga', 'kisoro', 'kanungu', 'rukungiri'];
  return districts.find((d) => q.includes(d));
}

function resolveRequestLocale(request: NextRequest, bodyLocale?: unknown): SupportedLocale {
  if (bodyLocale === 'nyn' || bodyLocale === 'en') {
    return bodyLocale;
  }
  return normalizeLocale(request.cookies.get(LOCALE_COOKIE_NAME)?.value);
}

export async function POST(request: NextRequest) {
  const cookieLocale = resolveRequestLocale(request);
  const ip = getClientIp(request);
  const rl = checkRateLimit(`kigezi-ai:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: translate(cookieLocale, 'ai.rateLimitError') },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: translate(cookieLocale, 'ai.invalidBodyError') },
      { status: 400 }
    );
  }

  const parsed = aiChatSchema.safeParse(body);
  if (!parsed.success) {
    const fallbackLocale = resolveRequestLocale(
      request,
      body && typeof body === 'object' ? (body as Record<string, unknown>).locale : undefined
    );
    return NextResponse.json(
      { error: translate(fallbackLocale, 'ai.invalidQuestionError') },
      { status: 400 }
    );
  }

  const locale = parsed.data.locale ?? cookieLocale;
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
        error: translate(locale, 'ai.geminiMissingError'),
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
      locale,
      history: parsed.data.history,
      grounding: { products, businesses, source },
    });

    return NextResponse.json({
      answer: result.answer,
      model: result.model,
      source,
      locale,
      matchedProducts: matchedProducts.items.length > 0 ? matchedProducts.items.slice(0, 4) : [],
      matchedBusinesses: businesses,
    });
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : 'Unknown error';
    console.error('[api/v1/ai/chat]', msg);
    return NextResponse.json(
      {
        error: translate(locale, 'ai.requestFailedError'),
        source,
        matchedProducts: matchedProducts.items.slice(0, 4),
        matchedBusinesses: businesses,
      },
      { status: 502 }
    );
  }
}
