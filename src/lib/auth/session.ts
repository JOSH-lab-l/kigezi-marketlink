import { createSupabaseServerClient } from '@/lib/supabase/server';
import type { AppRole, Profile } from '@/types/database';

export interface ServerSessionContext {
  configured: boolean;
  user: { id: string; email: string } | null;
  profile: Profile | null;
  roles: AppRole[];
}

export async function getServerSession(): Promise<ServerSessionContext> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { configured: false, user: null, profile: null, roles: [] };
  }

  const {
    data: { user },
    error,
  } = await supabase.auth.getUser();

  if (error || !user) {
    return { configured: true, user: null, profile: null, roles: [] };
  }

  const [{ data: profileData }, { data: roleRows }] = await Promise.all([
    supabase
      .from('profiles')
      .select(
        'id, full_name, phone, avatar_url, preferred_locale, district, town, account_status, seller_verification_status, is_demo, created_at, updated_at'
      )
      .eq('id', user.id)
      .maybeSingle(),
    supabase
      .from('user_roles')
      .select('roles(name)')
      .eq('user_id', user.id),
  ]);

  const roles: AppRole[] = [];
  if (Array.isArray(roleRows)) {
    for (const row of roleRows as Array<{ roles: { name: AppRole } | { name: AppRole }[] | null }>) {
      if (!row.roles) continue;
      if (Array.isArray(row.roles)) {
        for (const r of row.roles) {
          if (r?.name && !roles.includes(r.name)) roles.push(r.name);
        }
      } else if (row.roles.name && !roles.includes(row.roles.name)) {
        roles.push(row.roles.name);
      }
    }
  }

  const profile: Profile | null = profileData
    ? {
        ...(profileData as Omit<Profile, 'roles'>),
        roles,
      }
    : null;

  return {
    configured: true,
    user: { id: user.id, email: user.email || '' },
    profile,
    roles,
  };
}
