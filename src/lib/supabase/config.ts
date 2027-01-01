export function isSupabaseConfigured(): boolean {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  return Boolean(url && anonKey && url.startsWith('http') && anonKey.length > 20);
}

export function isSupabaseAdminConfigured(): boolean {
  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  return isSupabaseConfigured() && Boolean(serviceRoleKey && serviceRoleKey.length > 20);
}

export function isGeminiConfigured(): boolean {
  const apiKey = process.env.GEMINI_API_KEY;
  return Boolean(apiKey && apiKey.trim().length > 10);
}

export function getPublicContactConfig() {
  const customAddress = process.env.NEXT_PUBLIC_OFFICE_ADDRESS?.trim();
  return {
    phone: process.env.NEXT_PUBLIC_CONTACT_PHONE?.trim() || null,
    whatsapp: process.env.NEXT_PUBLIC_CONTACT_WHATSAPP?.trim() || null,
    email: process.env.NEXT_PUBLIC_CONTACT_EMAIL?.trim() || null,
    address: customAddress || 'Kabale District, Kigezi Region, Uganda',
    isCustomAddress: Boolean(customAddress),
  };
}
