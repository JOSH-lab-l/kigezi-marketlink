import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { ProfileFormClient } from '@/components/dashboard/ProfileFormClient';

export const dynamic = 'force-dynamic';

export default async function ProfileDashboardPage() {
  const session = await getServerSession();
  if (session.configured && !session.user) {
    redirect('/auth/login');
  }

  return (
    <DashboardShell roles={session.roles}>
      <ProfileFormClient
        profile={session.profile}
        supabaseConfigured={session.configured}
      />
    </DashboardShell>
  );
}
