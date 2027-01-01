import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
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

  const { data, error } = await supabase
    .from('favourites')
    .select(`
      id, product_id, business_id, created_at,
      product:products(id, name, slug, price, unit, status),
      business:businesses(id, name, slug, category)
    `)
    .eq('user_id', session.user.id)
    .order('created_at', { ascending: false });

  if (error) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.favouritesLoadFailed') }, { status: 500 });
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
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.signInForFavourites') }, { status: 401 });
  }

  let body: { product_id?: string; business_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const hasProduct = Boolean(body.product_id);
  const hasBusiness = Boolean(body.business_id);
  if (hasProduct === hasBusiness) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.favouriteIdXorRequired') },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  const { data, error } = await supabase
    .from('favourites')
    .insert({
      user_id: session.user.id,
      product_id: body.product_id || null,
      business_id: body.business_id || null,
    })
    .select()
    .single();

  if (error) {
    if (error.code === '23505') {
      return NextResponse.json({ alreadySaved: true });
    }
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.favouriteSaveFailed') }, { status: 500 });
  }

  return NextResponse.json({ favourite: data }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.supabaseNotConfigured') }, { status: 503 });
  }
  if (!session.user) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.authRequired') }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get('id');
  const productId = request.nextUrl.searchParams.get('product_id');
  const businessId = request.nextUrl.searchParams.get('business_id');

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  let query = supabase.from('favourites').delete().eq('user_id', session.user.id);
  if (id) {
    query = query.eq('id', id);
  } else if (productId) {
    query = query.eq('product_id', productId);
  } else if (businessId) {
    query = query.eq('business_id', businessId);
  } else {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.favouriteDeleteParamRequired') }, { status: 400 });
  }

  const { error } = await query;
  if (error) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.favouriteDeleteFailed') }, { status: 500 });
  }

  return NextResponse.json({ removed: true });
}
