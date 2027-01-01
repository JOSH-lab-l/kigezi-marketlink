import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { formatUGX, ORDER_STATUS_LABELS } from '@/lib/utils/format';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import type { Enquiry, Order } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function DashboardOverviewPage() {
  const session = await getServerSession();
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

  return (
    <DashboardShell roles={session.roles}>
      <div className="space-y-8">
        <div>
          <h1 className="font-display text-2xl font-bold text-ink">
            {session.profile ? `Welcome, ${session.profile.full_name}` : 'Dashboard Preview'}
          </h1>
          <p className="mt-1 text-sm text-muted">
            {session.configured
              ? `Active roles: ${session.roles.join(', ') || 'customer'}`
              : 'Connect Supabase environment variables to activate authentication, saved favourites, and live order tracking.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <div className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs text-muted">Purchase Requests</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{orders.length}</p>
          </div>
          <div className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs text-muted">Active Enquiries</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{enquiries.length}</p>
          </div>
          <div className="rounded-xl border border-line bg-white p-5">
            <p className="text-xs text-muted">Saved Favourites</p>
            <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{favouritesCount}</p>
          </div>
        </div>

        <section className="rounded-xl border border-line bg-white p-6">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-lg font-semibold text-ink">Recent Order History</h2>
            <Link href="/marketplace" className="text-xs font-semibold text-raspberry hover:underline">
              Browse marketplace
            </Link>
          </div>
          {orders.length === 0 ? (
            <p className="mt-3 text-sm text-muted">No purchase requests recorded yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-line">
              {orders.map((o) => (
                <div key={o.id} className="flex flex-wrap items-center justify-between gap-2 py-3 text-sm">
                  <span className="font-mono font-medium text-ink">{o.order_number}</span>
                  <span className="text-xs text-muted">{ORDER_STATUS_LABELS[o.status]}</span>
                  <span className="font-mono font-medium text-raspberry tabular-nums">
                    {formatUGX(Number(o.total_amount))}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-xl border border-line bg-white p-6">
          <h2 className="font-display text-lg font-semibold text-ink">Your Enquiries</h2>
          {enquiries.length === 0 ? (
            <p className="mt-3 text-sm text-muted">You have not sent any seller enquiries yet.</p>
          ) : (
            <div className="mt-4 divide-y divide-line text-sm">
              {enquiries.map((eq) => (
                <div key={eq.id} className="py-3">
                  <p className="text-ink">{eq.message}</p>
                  <p className="mt-0.5 text-xs text-muted">Status: {eq.status}</p>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </DashboardShell>
  );
}
