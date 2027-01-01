import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { profileUpdateSchema } from '@/lib/validation/schemas';

export async function GET() {
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ configured: false, profile: null, roles: [] });
  }
  if (!session.user) {
    return NextResponse.json({ error: 'Authentication required.' }, { status: 401 });
  }
  return NextResponse.json({
    configured: true,
    user: session.user,
    profile: session.profile,
    roles: session.roles,
  });
}

export async function PATCH(request: NextRequest) {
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

  const parsed = profileUpdateSchema.safeParse(body);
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
    return NextResponse.json({ error: 'Could not update profile.' }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
