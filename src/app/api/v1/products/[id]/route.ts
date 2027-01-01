import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/permissions/rbac';
import { getProductBySlug } from '@/lib/services/marketplace';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { productUpdateSchema } from '@/lib/validation/schemas';

export async function GET(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const result = await getProductBySlug(id);
  if (!result.product) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  return NextResponse.json(result);
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }
  if (!session.user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON request body.' }, { status: 400 });
  }

  const parsed = productUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const { data: existing } = await supabase
    .from('products')
    .select('id, seller_id')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  if (existing.seller_id !== session.user.id && !isAdmin(session.roles)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const { data, error } = await supabase
    .from('products')
    .update(parsed.data)
    .eq('id', id)
    .select()
    .single();

  if (error) {
    console.error('[api/v1/products PATCH]', error.message);
    return NextResponse.json({ error: 'Failed to update product.' }, { status: 500 });
  }

  return NextResponse.json({ product: data });
}

export async function DELETE(
  _request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ error: 'Supabase is not configured.' }, { status: 503 });
  }
  if (!session.user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: 'Database unavailable.' }, { status: 503 });
  }

  const { data: existing } = await supabase
    .from('products')
    .select('id, seller_id')
    .eq('id', id)
    .maybeSingle();

  if (!existing) {
    return NextResponse.json({ error: 'Product not found.' }, { status: 404 });
  }
  if (existing.seller_id !== session.user.id && !isAdmin(session.roles)) {
    return NextResponse.json({ error: 'Forbidden.' }, { status: 403 });
  }

  const { error } = await supabase
    .from('products')
    .update({ status: 'archived' })
    .eq('id', id);

  if (error) {
    console.error('[api/v1/products DELETE]', error.message);
    return NextResponse.json({ error: 'Failed to archive product.' }, { status: 500 });
  }

  return NextResponse.json({ archived: true, id });
}
