import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { getCategories, getLocations } from '@/lib/services/marketplace';
import { createSupabaseServerClient } from '@/lib/supabase/server';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { SellerStudioClient } from '@/components/dashboard/SellerStudioClient';
import type { Enquiry, Order, Product } from '@/types/database';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t('meta.sellerTitle') };
}

export default async function SellerDashboardPage() {
  const session = await getServerSession();
  if (session.configured && !session.user) {
    redirect('/auth/login');
  }

  const [{ items: categories }, { items: locations }] = await Promise.all([
    getCategories(),
    getLocations(),
  ]);

  let products: Product[] = [];
  let orders: Order[] = [];
  let enquiries: Enquiry[] = [];

  if (session.configured && session.user) {
    const supabase = await createSupabaseServerClient();
    if (supabase) {
      const [pRes, oRes, eRes] = await Promise.all([
        supabase
          .from('products')
          .select('id, name, price, unit, available_quantity, approval_status, status, created_at')
          .eq('seller_id', session.user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('orders')
          .select('id, order_number, status, total_amount, delivery_location, created_at')
          .eq('seller_id', session.user.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('enquiries')
          .select('id, message, status, seller_response, created_at')
          .eq('seller_id', session.user.id)
          .order('created_at', { ascending: false }),
      ]);
      products = (pRes.data as Product[]) ?? [];
      orders = (oRes.data as Order[]) ?? [];
      enquiries = (eRes.data as Enquiry[]) ?? [];
    }
  }

  return (
    <DashboardShell roles={session.roles}>
      <SellerStudioClient
        categories={categories}
        locations={locations}
        initialProducts={products}
        initialOrders={orders}
        initialEnquiries={enquiries}
        supabaseConfigured={session.configured}
      />
    </DashboardShell>
  );
}
