import { NextRequest, NextResponse } from 'next/server';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { checkRateLimit, getClientIp } from '@/lib/utils/rate-limit';
import { contactMessageSchema } from '@/lib/validation/schemas';

export async function POST(request: NextRequest) {
  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many messages sent. Please wait a minute and try again.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = contactMessageSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Please check the highlighted fields.', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json(
      { error: 'Supabase is not configured yet. Please configure environment variables to store contact submissions.' },
      { status: 503 }
    );
  }

  const { data, error } = await supabase
    .from('contact_messages')
    .insert({
      name: parsed.data.name,
      email: parsed.data.email,
      phone: parsed.data.phone || null,
      subject: parsed.data.subject,
      message: parsed.data.message,
      status: 'new',
    })
    .select('id, created_at')
    .single();

  if (error) {
    console.error('[api/v1/contact POST]', error.message);
    return NextResponse.json({ error: 'Could not save your message right now.' }, { status: 500 });
  }

  return NextResponse.json({ message: 'Message received. Thank you for contacting Kigezi MarketLink.', id: data.id }, { status: 201 });
}
