import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { getBusinesses } from '@/lib/services/marketplace';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { slugify } from '@/lib/utils/format';
import { businessCreateSchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function GET(request: NextRequest) {
  const sp = request.nextUrl.searchParams;
  const result = await getBusinesses({
    search: sp.get('search') || undefined,
    category: sp.get('category') || undefined,
    district: sp.get('district') || undefined,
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

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const parsed = businessCreateSchema.safeParse(body);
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
    .from('businesses')
    .insert({
      owner_id: session.user.id,
      name: parsed.data.name,
      slug,
      description: parsed.data.description,
      category: parsed.data.category,
      location_id: parsed.data.location_id || null,
      address_line: parsed.data.address_line || null,
      phone: parsed.data.phone || null,
      email: parsed.data.email || null,
      whatsapp: parsed.data.whatsapp || null,
      operating_hours: parsed.data.operating_hours || null,
      verification_status: 'pending',
      status: 'active',
      is_demo: false,
    })
    .select()
    .single();

  if (error) {
    console.error('[api/v1/businesses POST]', error.message);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.businessCreateFailed') }, { status: 500 });
  }

  return NextResponse.json({ business: data }, { status: 201 });
}
