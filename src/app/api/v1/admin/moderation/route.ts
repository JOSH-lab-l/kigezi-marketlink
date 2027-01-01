import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/permissions/rbac';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { adminModerationSchema } from '@/lib/validation/schemas';
import { apiTranslate, resolveApiLocale } from '@/i18n/api';

export async function POST(request: NextRequest) {
  const locale = resolveApiLocale(request);
  const session = await getServerSession();
  if (!session.configured) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.supabaseNotConfigured') }, { status: 503 });
  }
  if (!session.user) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.authRequired') }, { status: 401 });
  }
  if (!isAdmin(session.roles)) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.adminRequired') }, { status: 403 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const parsed = adminModerationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: apiTranslate(locale, 'apiErrors.invalidModerationPayload'), details: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.databaseUnavailable') }, { status: 503 });
  }

  const { entity_type, entity_id, action, note } = parsed.data;
  let updateError: string | null = null;

  if (entity_type === 'product') {
    if (action === 'approve') {
      const { error } = await supabase.from('products').update({ approval_status: 'approved' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'reject') {
      const { error } = await supabase.from('products').update({ approval_status: 'rejected' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'toggle_featured') {
      const { data: current } = await supabase.from('products').select('is_featured').eq('id', entity_id).maybeSingle();
      const { error } = await supabase.from('products').update({ is_featured: !current?.is_featured }).eq('id', entity_id);
      updateError = error?.message ?? null;
    }
  } else if (entity_type === 'business') {
    if (action === 'verify' || action === 'approve') {
      const { error } = await supabase.from('businesses').update({ verification_status: 'verified', status: 'active' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'reject') {
      const { error } = await supabase.from('businesses').update({ verification_status: 'rejected' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'suspend') {
      const { error } = await supabase.from('businesses').update({ status: 'suspended' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    }
  } else if (entity_type === 'seller' || entity_type === 'user') {
    if (action === 'verify' || action === 'approve') {
      const { error } = await supabase.from('profiles').update({ seller_verification_status: 'verified', account_status: 'active' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'reject') {
      const { error } = await supabase.from('profiles').update({ seller_verification_status: 'rejected' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'suspend') {
      const { error } = await supabase.from('profiles').update({ account_status: 'suspended' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'reactivate') {
      const { error } = await supabase.from('profiles').update({ account_status: 'active' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    }
  } else if (entity_type === 'campaign') {
    if (action === 'approve') {
      const { error } = await supabase.from('advertising_campaigns').update({ status: 'approved' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'reject') {
      const { error } = await supabase.from('advertising_campaigns').update({ status: 'rejected' }).eq('id', entity_id);
      updateError = error?.message ?? null;
    } else if (action === 'mark_paid') {
      const { error } = await supabase
        .from('advertising_campaigns')
        .update({ payment_status: 'verified_paid', status: 'active' })
        .eq('id', entity_id);
      updateError = error?.message ?? null;
    }
  }

  if (updateError) {
    console.error('[api/v1/admin/moderation]', updateError);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.moderationFailed') }, { status: 500 });
  }

  await supabase.from('audit_logs').insert({
    actor_id: session.user.id,
    action: `${entity_type}_${action}`,
    entity_type,
    entity_id,
    metadata: { note: note || null },
  });

  return NextResponse.json({ ok: true, entity_type, entity_id, action });
}
