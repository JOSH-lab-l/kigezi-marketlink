import { isSupabaseConfigured } from '@/lib/supabase/config';

export function resolveImageUrl(storagePath: string | null | undefined, bucket: 'product-images' | 'business-images' | 'advertising-images' = 'product-images'): string {
  if (!storagePath) {
    return bucket === 'business-images'
      ? '/images/business-local-market.jpg'
      : '/images/produce-mixed-harvest.jpg';
  }
  if (storagePath.startsWith('/') || storagePath.startsWith('https://') || storagePath.startsWith('http://')) {
    return storagePath;
  }
  if (isSupabaseConfigured()) {
    const base = process.env.NEXT_PUBLIC_SUPABASE_URL!.replace(/\/$/, '');
    return `${base}/storage/v1/object/public/${bucket}/${storagePath.replace(/^\//, '')}`;
  }
  return '/images/produce-mixed-harvest.jpg';
}
