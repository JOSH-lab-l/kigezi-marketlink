import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { getServerSession } from '@/lib/auth/session';
import { DashboardShell } from '@/components/dashboard/DashboardShell';
import { ProfileFormClient } from '@/components/dashboard/ProfileFormClient';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return { title: t('meta.profileTitle') };
}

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
