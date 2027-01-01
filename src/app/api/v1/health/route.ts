import { NextResponse } from 'next/server';
import {
  isGeminiConfigured,
  isSupabaseAdminConfigured,
  isSupabaseConfigured,
} from '@/lib/supabase/config';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    service: 'kigezi-marketlink',
    apiVersion: 'v1',
    integrations: {
      supabasePublicConfigured: isSupabaseConfigured(),
      supabaseAdminConfigured: isSupabaseAdminConfigured(),
      geminiConfigured: isGeminiConfigured(),
    },
  });
}
