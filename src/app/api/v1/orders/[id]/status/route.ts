import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { orderStatusUpdateSchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ id: string }> }
) {
  const locale = resolveApiLocale(request);
  const { id } = await context.params;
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

  const parsed = orderStatusUpdateSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.invalidOrderStatus'), details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  const { data, error } = await supabase.rpc('transition_order_status', {
    p_order_id: id,
    p_new_status: parsed.data.status,
  });

  if (error) {
    return NextResponse.json(
      {
        error:
          locale === 'en' && error.message
            ? error.message
            : apiTranslate(locale, 'apiErrors.orderStatusForbidden'),
      },
      { status: 400 }
    );
  }

  return NextResponse.json({ order: data });
}
