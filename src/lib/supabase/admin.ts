import { createClient } from '@supabase/supabase-js';
import { isSupabaseAdminConfigured } from './config';

/**
 * Server-only Supabase admin client using the service role key.
 * NEVER import this module into a Client Component.
 */
export function createSupabaseAdminClient() {
  if (!isSupabaseAdminConfigured()) {
    return null;
  }

  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!,
    {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }
  );
}
