import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { profileUpdateSchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function GET(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ configured: false, profile: null, roles: [] });
  }
  if (!session.user) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.authRequired') }, { status: 401 });
  }
  return NextResponse.json({
    configured: true,
    user: session.user,
    profile: session.profile,
    roles: session.roles,
  });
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

  const parsed = profileUpdateSchema.safeParse(body);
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

  // Explicitly allowlist editable fields — never allow client to mutate roles/status
  const { data, error } = await supabase
    .from('profiles')
    .update({
      full_name: parsed.data.full_name,
      phone: parsed.data.phone || null,
      district: parsed.data.district,
      town: parsed.data.town || null,
      preferred_locale: parsed.data.preferred_locale,
    })
    .eq('id', session.user.id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.profileUpdateFailed') }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
