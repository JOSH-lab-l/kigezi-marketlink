import Link from 'next/link';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { isAdmin } from '@/lib/permissions/rbac';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { AdminModerationClient } from '@/components/admin/AdminModerationClient';
import { BrandLogo } from '@/components/layout/BrandLogo';
import type { AdvertisingCampaign, AuditLog, Business, Product } from '@/types/database';

export const dynamic = 'force-dynamic';

export default async function AdminPage() {
  const session = await getServerSession();

  if (!session.configured) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-xl border border-gold/50 bg-cream p-8">
          <div className="mb-4">
            <Link href="/" aria-label="Kigezi MarketLink Home">
              <BrandLogo tone="dark" size="dashboard" />
            </Link>
          </div>
          <h1 className="font-display text-2xl font-bold text-ink">Administrator Console</h1>
          <p className="mt-2 text-sm text-muted">
            Supabase is not configured yet. Connect NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, and SUPABASE_SERVICE_ROLE_KEY, then securely assign the admin role in PostgreSQL via SQL (instructions in README.md).
          </p>
          <Link
            href="/about#setup"
            className="mt-5 inline-flex h-10 items-center rounded-lg bg-raspberry px-5 text-sm font-semibold text-white"
          >
            View configuration status
          </Link>
        </div>
      </div>
    );
  }

  if (!session.user) {
    redirect('/auth/login');
  }

  if (!isAdmin(session.roles)) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16 text-center">
        <div className="mb-4 flex justify-center">
          <Link href="/" aria-label="Kigezi MarketLink Home">
            <BrandLogo tone="dark" size="dashboard" />
          </Link>
        </div>
        <h1 className="font-display text-2xl font-bold text-ink">Access Restricted</h1>
        <p className="mt-2 text-sm text-muted">
          Administrator privileges are required to access platform moderation, verification, and audit logs.
        </p>
        <Link
          href="/dashboard"
          className="mt-6 inline-flex h-10 items-center rounded-lg bg-raspberry px-5 text-sm font-semibold text-white"
        >
          Return to Dashboard
        </Link>
      </div>
    );
  }

  const supabase = await createSupabaseServerClient();
  let products: Product[] = [];
  let businesses: Business[] = [];
  let campaigns: AdvertisingCampaign[] = [];
  let auditLogs: AuditLog[] = [];
  let totalUsers = 0;
  let totalOrders = 0;

  if (supabase) {
    const [uRes, oRes, pRes, bRes, cRes, aRes] = await Promise.all([
      supabase.from('profiles').select('id', { count: 'exact', head: true }),
      supabase.from('orders').select('id', { count: 'exact', head: true }),
      supabase.from('products').select('id, name, price, approval_status, status').order('created_at', { ascending: false }).limit(30),
      supabase.from('businesses').select('id, name, verification_status, status').order('created_at', { ascending: false }).limit(30),
      supabase.from('advertising_campaigns').select('id, campaign_name, status, payment_status').order('created_at', { ascending: false }).limit(30),
      supabase.from('audit_logs').select('id, actor_id, action, entity_type, entity_id, metadata, created_at').order('created_at', { ascending: false }).limit(25),
    ]);
    totalUsers = uRes.count ?? 0;
    totalOrders = oRes.count ?? 0;
    products = (pRes.data as Product[]) ?? [];
    businesses = (bRes.data as Business[]) ?? [];
    campaigns = (cRes.data as AdvertisingCampaign[]) ?? [];
    auditLogs = (aRes.data as AuditLog[]) ?? [];
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <Link href="/" aria-label="Kigezi MarketLink Home" className="shrink-0">
            <BrandLogo tone="dark" size="dashboard" />
          </Link>
          <div>
            <h1 className="font-display text-3xl font-bold text-ink">Administration Console</h1>
            <p className="mt-1 text-sm text-muted">
              Moderate listings, verify sellers and businesses, review advertising campaigns, and inspect audit logs.
            </p>
          </div>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-xs text-muted">Registered Users</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{totalUsers}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-xs text-muted">Listed Products</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{products.length}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-xs text-muted">Total Orders</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{totalOrders}</p>
        </div>
        <div className="rounded-xl border border-line bg-white p-5">
          <p className="text-xs text-muted">Ad Campaigns</p>
          <p className="mt-1 font-mono text-2xl font-semibold text-raspberry tabular-nums">{campaigns.length}</p>
        </div>
      </div>

      <AdminModerationClient
        products={products}
        businesses={businesses}
        campaigns={campaigns}
        auditLogs={auditLogs}
      />
    </div>
  );
}
