import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { canManageSellerResources } from '@/lib/permissions/rbac';
import { getProducts } from '@/lib/services/marketplace';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/format';
import { productCreateSchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const sortParam = sp.get('sort');
  const sort =
    sortParam === 'price_asc' || sortParam === 'price_desc' ? sortParam : 'newest';

  const result = await getProducts({
    search: sp.get('search') || undefined,
    category: sp.get('category') || undefined,
    district: sp.get('district') || undefined,
    availability: sp.get('availability') === 'all' ? 'all' : 'available',
    sort,
    page: Number(sp.get('page') || 1),
    pageSize: Number(sp.get('pageSize') || 12),
    featuredOnly: sp.get('featured') === 'true',
  });

  return NextResponse.json(result);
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
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.authRequired') }, { status: 401 });
  }
  if (!canManageSellerResources(session.roles)) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.sellerRoleRequired') },
      { status: 403 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const parsed = productCreateSchema.safeParse(body);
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

  const uniqueSuffix = Date.now().toString(36).slice(-5);
  const slug = `${slugify(parsed.data.name)}-${uniqueSuffix}`;

  const { data, error } = await supabase
    .from('products')
    .insert({
      seller_id: session.user.id,
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      category_id: parsed.data.category_id,
      location_id: parsed.data.location_id || null,
      business_id: parsed.data.business_id || null,
      price: parsed.data.price,
      unit: parsed.data.unit,
      available_quantity: parsed.data.available_quantity,
      minimum_order_quantity: parsed.data.minimum_order_quantity,
      status: parsed.data.status,
      approval_status: 'pending',
      is_featured: false,
      is_demo: false,
    })
    .select()
    .single();

  if (error) {
    console.error('[api/v1/products POST]', error.message);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.productCreateFailed') }, { status: 500 });
  }

  return NextResponse.json({ product: data }, { status: 201 });
}
