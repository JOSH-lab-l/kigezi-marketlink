import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/permissions/rbac';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { orderCreateSchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function GET(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({
      items: [],
      source: 'demo',
      message: apiTranslate(locale, 'apiErrors.supabaseNotConfigured'),
    });
  }
  if (!session.user) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.authRequired') }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  const scope = request.nextUrl.searchParams.get('scope') || 'buyer';
  let query = supabase
    .from('orders')
    .select(`
      id, buyer_id, seller_id, order_number, status, total_amount,
      currency, payment_method, payment_status, delivery_location,
      buyer_phone, notes, is_demo, created_at, updated_at,
      items:order_items(id, order_id, product_id, product_name_snapshot, unit_snapshot, unit_price_snapshot, quantity, subtotal),
      buyer:profiles!orders_buyer_id_fkey(id, full_name, phone),
      seller:profiles!orders_seller_id_fkey(id, full_name, phone)
    `)
    .order('created_at', { ascending: false })
    .limit(50);

  if (scope === 'admin' && isAdmin(session.roles)) {
    // admin sees all orders
  } else if (scope === 'seller') {
    query = query.eq('seller_id', session.user.id);
  } else {
    query = query.eq('buyer_id', session.user.id);
  }

  const { data, error } = await query;
  if (error) {
    console.error('[api/v1/orders GET]', error.message);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.ordersLoadFailed') }, { status: 500 });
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
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.signInToOrder') }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const parsed = orderCreateSchema.safeParse(body);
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

  // Transaction-safe stock decrement & server-side UGX total calculation via PostgreSQL RPC
  const { data, error } = await supabase.rpc('place_order_atomic', {
    p_buyer_id: session.user.id,
    p_product_id: parsed.data.product_id,
    p_quantity: parsed.data.quantity,
    p_delivery_location: parsed.data.delivery_location,
    p_buyer_phone: parsed.data.buyer_phone,
    p_notes: parsed.data.notes ?? null,
  });

  if (error) {
    return NextResponse.json(
      {
        error:
          locale === 'en' && error.message
            ? error.message
            : apiTranslate(locale, 'apiErrors.orderCreateFailed'),
      },
      { status: 400 }
    );
  }

  return NextResponse.json({ order: data }, { status: 201 });
}
