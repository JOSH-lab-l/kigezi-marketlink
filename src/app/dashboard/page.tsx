import type { Metadata } from 'next';
import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatUGX } from '@/lib/utils/format';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import type { Enquiry, Order } from '@/types/database';
import { getServerI18n } from '@/i18n/server';
import { getAccountRoleLabel, getOrderStatusLabel, getStatusLabel } from '@/i18n/translate';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t('meta.dashboardTitle') };
}

export default async function DashboardOverviewPage() {
  const [session, { locale, t }] = await Promise.all([
    getServerSession(),
    getServerI18n(),
  ]);
  if (session.configured && !session.user) {
    redirect('/auth/login');
  }

  let orders: Order[] = [];
  let enquiries: Enquiry[] = [];
  let favouritesCount = 0;

  if (session.configured && session.user) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const [ordRes, enqRes, favRes] = await Promise.all([
        supabase
          .from('orders')
          .select('id, order_number, status, total_amount, created_at')
          .eq('buyer_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('enquiries')
          .select('id, message, status, created_at')
          .eq('customer_id', session.user.id)
          .order('created_at', { ascending: false })
          .limit(10),
        supabase
          .from('favourites')
          .select('id', { count: 'exact', head: true })
          .eq('user_id', session.user.id),
      ]);
      orders = (ordRes.data as Order[]) ?? [];
      enquiries = (enqRes.data as Enquiry[]) ?? [];
      favouritesCount = favRes.count ?? 0;
    }
  }

  const roleLabels =
    session.roles.length > 0
      ? session.roles.map((r) => getAccountRoleLabel(locale, r)).join(', ')
      : getAccountRoleLabel(locale, 'customer');

  return (
    <DashboardShell roles={session.roles}>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">
            {session.profile
              ? t('dashboard.welcomeName', { name: session.profile.full_name })
              : t('dashboard.dashboardPreview')}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {session.configured
              ? t('dashboard.activeRoles', { roles: roleLabels })
              : t('dashboard.previewNote')}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs text-muted">{t('dashboard.purchaseRequests')}</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{orders.length}</p>
          </div>
          <div className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs text-muted">{t('dashboard.activeEnquiries')}</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{enquiries.length}</p>
          </div>
          <div className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs text-muted">{t('dashboard.savedFavourites')}</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{favouritesCount}</p>
          </div>
        </div>

        <section className="rounded-xl border border-line bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">
              {t('dashboard.recentOrders')}
            </h2>
            <Link href="/marketplace" className="text-xs font-semibold text-raspberry hover:underline">
              {t('dashboard.browseMarketplace')}
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t('dashboard.noOrdersYet')}</p>
          ) : (
            <div className="mt-4 divide-y divide-line">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span className="font-mono font-medium text-ink">{o.order_number}</span>
                  <span className="text-xs text-muted">
                    {getOrderStatusLabel(locale, o.status)}
                  </span>
                  <span className="font-mono font-medium text-raspberry tabular-nums">
                    {formatUGX(Number(o.total_amount))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-ink">
            {t('dashboard.yourEnquiries')}
          </h2>
          {enquiries.length === 0 ? (
            <p className="mt-3 text-sm text-muted">{t('dashboard.noEnquiriesYet')}</p>
          ) : (
            <div className="mt-4 divide-y divide-line text-sm">
              {enquiries.map((eq) => (
                <div key={eq.id} className="py-3">
                  <p className="text-ink">{eq.message}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {t('dashboard.statusPrefix', { status: getStatusLabel(locale, eq.status) })}
                  </p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
