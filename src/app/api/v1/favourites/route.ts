import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';

export async function GET() {
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ items: [], source: 'demo' });
  }
  if (!session.user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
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
    return NextResponse.json({ error: 'Could not load favourites.' }, { status: 500 });
  }

  return NextResponse.json({ items: data ?? [], source: 'supabase' });
}

export async function POST(request: NextRequest) {
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json(
      { error: 'Supabase is not configured. Configure Supabase to save favourites.' },
      { status: 503 }
    );
  }
  if (!session.user) {
    return NextResponse.json({ error: 'Please sign in to save favourites.' }, { status: 401 });
  }

  let body: { product_id?: string; business_id?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const hasProduct = Boolean(body.product_id);
  const hasBusiness = Boolean(body.business_id);
  if (hasProduct === hasBusiness) {
    return NextResponse.json(
      { error: 'Provide exactly one of product_id or business_id.' },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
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
    return NextResponse.json({ error: 'Could not save favourite.' }, { status: 500 });
  }

  return NextResponse.json({ favourite: data }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }
  if (!session.user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const id = request.nextUrl.searchParams.get('id');
  const productId = request.nextUrl.searchParams.get('product_id');
  const businessId = request.nextUrl.searchParams.get('business_id');

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  let query = supabase.from('favourites').delete().eq('user_id', session.user.id);
  if (id) {
    query = query.eq('id', id);
  } else if (productId) {
    query = query.eq('product_id', productId);
  } else if (businessId) {
    query = query.eq('business_id', businessId);
  } else {
    return NextResponse.json({ error: 'Provide id, product_id, or business_id.' }, { status: 400 });
  }

  const { error } = await query;
  if (error) {
    return NextResponse.json({ error: 'Failed to remove favourite.' }, { status: 500 });
  }

  return NextResponse.json({ removed: true });
}
