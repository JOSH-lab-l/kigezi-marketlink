import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/permissions/rbac';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { campaignCreateSchema } from '@/lib/validation/schemas';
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

  const scope = request.nextUrl.searchParams.get('scope') || 'own';
  let query = supabase
    .from('advertising_campaigns')
    .select(`
      id, advertiser_id, business_id, package_id, campaign_name,
      banner_image_path, target_url, status, start_date, end_date,
      payment_status, payment_reference, impressions, clicks,
      created_at, updated_at,
      package:advertising_packages(id, code, name, monthly_price),
      business:businesses(id, name)
    `)
    .order('created_at', { ascending: false })
    .limit(50);

  if (!(scope === 'admin' && isAdmin(session.roles))) {
    query = query.eq('advertiser_id', session.user.id);
  }

  const { data, error } = await query;
  if (error) {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.campaignsLoadFailed') }, { status: 500 });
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
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.signInToAdvertise') }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.invalidJson') }, { status: 400 });
  }

  const parsed = campaignCreateSchema.safeParse(body);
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

  // Strictly enforce unpaid / awaiting_verification on creation — NEVER fake paid confirmations
  const paymentStatus = parsed.data.payment_reference ? 'awaiting_verification' : 'unpaid';

  const { data, error } = await supabase
    .from('advertising_campaigns')
    .insert({
      advertiser_id: session.user.id,
      business_id: parsed.data.business_id || null,
      package_id: parsed.data.package_id,
      campaign_name: parsed.data.campaign_name,
      target_url: parsed.data.target_url || null,
      payment_reference: parsed.data.payment_reference || null,
      status: 'pending_review',
      payment_status: paymentStatus,
    })
    .select()
    .single();

  if (error) {
    console.error('[api/v1/advertising/campaigns POST]', error.message);
    return NextResponse.json({ error: apiTranslate(locale, 'apiErrors.campaignSubmitFailed') }, { status: 500 });
  }

  return NextResponse.json({ campaign: data }, { status: 201 });
}
