import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { getLocations } from '@/lib/services/marketplace';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { BusinessFormClient } from '@/components/dashboard/BusinessFormClient';

export const dynamic = 'force-dynamic';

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
