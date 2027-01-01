import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIp } from '@/lib/utils/rate-limit';
import { contactMessageSchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function POST(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.contactRateLimit') },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.contactCheckFields'), details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.supabaseNotConfigured') },
      { status: 503 }
    );
  }

  const { error } = await supabase
    .from('contact_messages')
    .insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'new',
    });

  if (error) {
    console.error('[api/v1/contact POST]', error.message);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.contactSaveFailed') }, { status: 500 });
  }

  return NextResponse.json(
    { message: apiTranslate(locale, 'apiErrors.contactSavedSuccess') },
    { status: 201 }
  );
}
