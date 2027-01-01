import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { getLocations } from '@/lib/services/marketplace';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { BusinessFormClient } from '@/components/dashboard/BusinessFormClient';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t('meta.businessFormTitle') };
}

export default async function BusinessDashboardPage() {
  const session = await getServerSession();
  if (session.configured && !session.user) {
    redirect('/auth/login');
  }

  const { items: locations } = await getLocations();

  return (
    <DashboardShell roles={session.roles}>
      <BusinessFormClient
        locations={locations}
        supabaseConfigured={session.configured}
      />
    </DashboardShell>
  );
}
