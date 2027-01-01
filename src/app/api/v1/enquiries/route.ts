import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/permissions/rbac';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { enquiryCreateSchema, enquiryReplySchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function GET(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ items: [], source: 'demo' });
  }
  if (!session.user) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.authRequired') }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  const scope = request.nextUrl.searchParams.get('scope') || 'customer';
  let query = supabase
    .from('enquiries')
    .select(`
      id, customer_id, seller_id, product_id, message, quantity_requested,
      seller_response, status, created_at, updated_at,
      product:products(id, name, slug),
      customer:profiles!enquiries_customer_id_fkey(id, full_name, phone),
      seller:profiles!enquiries_seller_id_fkey(id, full_name, phone)
    `)
    .order('created_at', { ascending: false })
    .limit(50);

  if (scope === 'admin' && isAdmin(session.roles)) {
    // admin reads all
  } else if (scope === 'seller') {
    query = query.eq('seller_id', session.user.id);
  } else {
    query = query.eq('customer_id', session.user.id);
  }

  const { data, error } = await query;
  if (error) {
    console.error('[api/v1/enquiries GET]', error.message);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.enquiriesLoadFailed') }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [], source: 'supabase' });
}

export async function POST(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.supabaseNotConfigured') },
      { status: 503 }
    );
  }
  if (!session.user) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.signInForEnquiry') }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const parsed = enquiryCreateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.validationFailed'), details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  if (parsed.data.seller_id === session.user.id) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.selfEnquiryForbidden') }, { status: 400 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('enquiries')
    .insert({
      customer_id: session.user.id,
      seller_id: parsed.data.seller_id,
      product_id: parsed.data.product_id || null,
      message: parsed.data.message,
      quantity_requested: parsed.data.quantity_requested ?? null,
      status: 'open',
    })
    .select()
    .single();

  if (error) {
    console.error('[api/v1/enquiries POST]', error.message);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.enquirySubmitFailed') }, { status: 500 });
  }

  return NextResponse.json({ enquiry: data }, { status: 201 });
}

export async function PATCH(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.supabaseNotConfigured') }, { status: 503 });
  }
  if (!session.user) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.authRequired') }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const id = typeof (body as { id?: unknown })?.id === 'string' ? (body as { id: string }).id : '';
  if (!id) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.enquiryIdRequired') }, { status: 400 });
  }

  const parsed = enquiryReplySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.validationFailed'), details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  const { data: existing } = await supabase
    .from('enquiries')
    .select('id, seller_id')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.enquiryNotFound') }, { status: 404 });
  }
  if (existing.seller_id !== session.user.id && !isAdmin(session.roles)) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.forbidden') }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('enquiries')
    .update({
      seller_response: parsed.data.seller_response,
      status: parsed.data.status,
    })
    .eq('id', id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.enquiryUpdateFailed') }, { status: 500 });
  }

  return NextResponse.json({ enquiry: data });
}
