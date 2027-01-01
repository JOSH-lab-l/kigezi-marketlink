import { createSupabaseServerClient } from '@/lib/supabase/server';
import {
  DEMO_BUSINESSES,
  DEMO_CATEGORIES,
  DEMO_LOCATIONS,
  DEMO_PACKAGES,
  DEMO_PRODUCTS,
} from '@/lib/data/demo-catalog';
import type {
  AdvertisingPackage,
  Business,
  BusinessCategory,
  LocationItem,
  PaginatedResult,
  Product,
  ProductCategory,
} from '@/types/database';

export interface ProductQueryParams {
  search?: string;
  category?: string;
  district?: string;
  availability?: 'all' | 'available';
  sort?: 'newest' | 'price_asc' | 'price_desc';
  featuredOnly?: boolean;
  page?: number;
  pageSize?: number;
}

export async function getCategories(): Promise<{ items: ProductCategory[]; source: 'supabase' | 'demo' }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { items: DEMO_CATEGORIES, source: 'demo' };
  }

  const { data, error } = await supabase
    .from('product_categories')
    .select('id, name, slug, description, image_url, display_order, active')
    .eq('active', true)
    .order('display_order', { ascending: true });

  if (error || !data) {
    console.error('[marketplace] getCategories failed:', error?.message);
    return { items: [], source: 'supabase' };
  }

  return { items: data as ProductCategory[], source: 'supabase' };
}

export async function getLocations(): Promise<{ items: LocationItem[]; source: 'supabase' | 'demo' }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { items: DEMO_LOCATIONS, source: 'demo' };
  }

  const { data, error } = await supabase
    .from('locations')
    .select('id, district, subcounty, town, village')
    .eq('is_active', true)
    .order('district', { ascending: true })
    .order('town', { ascending: true });

  if (error || !data) {
    console.error('[marketplace] getLocations failed:', error?.message);
    return { items: [], source: 'supabase' };
  }

  return { items: data as LocationItem[], source: 'supabase' };
}

export async function getProducts(params: ProductQueryParams = {}): Promise<PaginatedResult<Product>> {
  const page = Math.max(1, Number(params.page) || 1);
  const pageSize = Math.min(48, Math.max(1, Number(params.pageSize) || 12));
  const search = (params.search || '').trim();
  const category = (params.category || '').trim();
  const district = (params.district || '').trim();
  const sort = params.sort || 'newest';

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    let filtered = DEMO_PRODUCTS.filter((p) => p.approval_status === 'approved');
    if (params.featuredOnly) {
      filtered = filtered.filter((p) => p.is_featured);
    }
    if (params.availability !== 'all') {
      filtered = filtered.filter((p) => p.status === 'available');
    }
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.description.toLowerCase().includes(q) ||
          p.category?.name.toLowerCase().includes(q) ||
          p.location?.district.toLowerCase().includes(q) ||
          p.location?.town.toLowerCase().includes(q)
      );
    }
    if (category && category !== 'all') {
      filtered = filtered.filter(
        (p) => p.category?.slug === category || p.category_id === category
      );
    }
    if (district && district !== 'all') {
      const d = district.toLowerCase();
      filtered = filtered.filter(
        (p) =>
          p.location?.district.toLowerCase() === d ||
          p.location?.town.toLowerCase().includes(d)
      );
    }

    if (sort === 'price_asc') {
      filtered = [...filtered].sort((a, b) => a.price - b.price);
    } else if (sort === 'price_desc') {
      filtered = [...filtered].sort((a, b) => b.price - a.price);
    } else {
      filtered = [...filtered].sort((a, b) => b.created_at.localeCompare(a.created_at));
    }

    const total = filtered.length;
    const start = (page - 1) * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      total,
      page,
      pageSize,
      totalPages: Math.max(1, Math.ceil(total / pageSize)),
      source: 'demo',
    };
  }

  let query = supabase
    .from('products')
    .select(
      `
      id, seller_id, business_id, category_id, name, slug, description,
      price, unit, available_quantity, minimum_order_quantity,
      status, approval_status, is_featured, is_demo, location_id,
      created_at, updated_at,
      category:product_categories!inner(id, name, slug),
      location:locations(id, district, town, subcounty),
      seller:profiles(id, full_name, phone, seller_verification_status, district, town),
      images:product_images(id, product_id, storage_path, alt_text, display_order)
    `,
      { count: 'exact' }
    )
    .eq('approval_status', 'approved');

  if (params.featuredOnly) {
    query = query.eq('is_featured', true);
  }
  if (params.availability !== 'all') {
    query = query.eq('status', 'available');
  }
  if (category && category !== 'all') {
    query = query.eq('category.slug', category);
  }
  if (search) {
    const escaped = search.replace(/[%_,()]/g, '');
    if (escaped) {
      query = query.or(`name.ilike.%${escaped}%,description.ilike.%${escaped}%`);
    }
  }

  if (sort === 'price_asc') {
    query = query.order('price', { ascending: true });
  } else if (sort === 'price_desc') {
    query = query.order('price', { ascending: false });
  } else {
    query = query.order('created_at', { ascending: false });
  }

  const from = (page - 1) * pageSize;
  const to = from + pageSize - 1;
  const { data, count, error } = await query.range(from, to);

  if (error || !data) {
    console.error('[marketplace] getProducts failed:', error?.message);
    return { items: [], total: 0, page, pageSize, totalPages: 1, source: 'supabase' };
  }

  let items = (data as unknown as Product[]).map((row) => ({
    ...row,
    price: Number(row.price),
    available_quantity: Number(row.available_quantity),
    minimum_order_quantity: Number(row.minimum_order_quantity),
  }));

  if (district && district !== 'all') {
    const d = district.toLowerCase();
    items = items.filter(
      (p) =>
        p.location?.district?.toLowerCase() === d ||
        p.location?.town?.toLowerCase().includes(d)
    );
  }

  const total = district && district !== 'all' ? items.length : count ?? items.length;
  return {
    items,
    total,
    page,
    pageSize,
    totalPages: Math.max(1, Math.ceil(total / pageSize)),
    source: 'supabase',
  };
}

export async function getProductBySlug(slug: string): Promise<{ product: Product | null; related: Product[]; source: 'supabase' | 'demo' }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const found = DEMO_PRODUCTS.find((p) => p.slug === slug || p.id === slug) || null;
    const related = found
      ? DEMO_PRODUCTS.filter((p) => p.id !== found.id && (p.category_id === found.category_id || p.is_featured)).slice(0, 3)
      : [];
    return { product: found, related, source: 'demo' };
  }

  const { data, error } = await supabase
    .from('products')
    .select(`
      id, seller_id, business_id, category_id, name, slug, description,
      price, unit, available_quantity, minimum_order_quantity,
      status, approval_status, is_featured, is_demo, location_id,
      created_at, updated_at,
      category:product_categories(id, name, slug),
      location:locations(id, district, town, subcounty),
      seller:profiles(id, full_name, phone, seller_verification_status, district, town),
      images:product_images(id, product_id, storage_path, alt_text, display_order)
    `)
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) {
    return { product: null, related: [], source: 'supabase' };
  }

  const product = {
    ...(data as unknown as Product),
    price: Number((data as { price: number }).price),
    available_quantity: Number((data as { available_quantity: number }).available_quantity),
    minimum_order_quantity: Number((data as { minimum_order_quantity: number }).minimum_order_quantity),
  };

  const { items: relatedItems } = await getProducts({
    category: product.category?.slug,
    pageSize: 4,
  });

  return {
    product,
    related: relatedItems.filter((p) => p.id !== product.id).slice(0, 3),
    source: 'supabase',
  };
}

export async function getBusinesses(params: {
  search?: string;
  category?: BusinessCategory | 'all' | string;
  district?: string;
} = {}): Promise<{ items: Business[]; source: 'supabase' | 'demo' }> {
  const search = (params.search || '').trim().toLowerCase();
  const category = (params.category || '').trim();
  const district = (params.district || '').trim().toLowerCase();

  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    let items = [...DEMO_BUSINESSES];
    if (search) {
      items = items.filter(
        (b) =>
          b.name.toLowerCase().includes(search) ||
          b.description.toLowerCase().includes(search) ||
          b.location?.town.toLowerCase().includes(search)
      );
    }
    if (category && category !== 'all') {
      items = items.filter((b) => b.category === category);
    }
    if (district && district !== 'all') {
      items = items.filter((b) => b.location?.district.toLowerCase() === district);
    }
    return { items, source: 'demo' };
  }

  let query = supabase
    .from('businesses')
    .select(`
      id, owner_id, name, slug, description, category, location_id,
      address_line, phone, email, whatsapp, operating_hours, image_path,
      verification_status, status, is_demo, created_at, updated_at,
      location:locations(id, district, town)
    `)
    .eq('status', 'active')
    .order('created_at', { ascending: false });

  if (category && category !== 'all') {
    query = query.eq('category', category);
  }
  if (search) {
    const escaped = search.replace(/[%_,()]/g, '');
    if (escaped) {
      query = query.or(`name.ilike.%${escaped}%,description.ilike.%${escaped}%`);
    }
  }

  const { data, error } = await query;
  if (error || !data) {
    console.error('[marketplace] getBusinesses failed:', error?.message);
    return { items: [], source: 'supabase' };
  }

  let items = data as unknown as Business[];
  if (district && district !== 'all') {
    items = items.filter((b) => b.location?.district?.toLowerCase() === district);
  }

  return { items, source: 'supabase' };
}

export async function getBusinessBySlug(slug: string): Promise<{ business: Business | null; source: 'supabase' | 'demo' }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return {
      business: DEMO_BUSINESSES.find((b) => b.slug === slug || b.id === slug) || null,
      source: 'demo',
    };
  }

  const { data, error } = await supabase
    .from('businesses')
    .select(`
      id, owner_id, name, slug, description, category, location_id,
      address_line, phone, email, whatsapp, operating_hours, image_path,
      verification_status, status, is_demo, created_at, updated_at,
      location:locations(id, district, town)
    `)
    .eq('slug', slug)
    .maybeSingle();

  if (error || !data) {
    return { business: null, source: 'supabase' };
  }

  return { business: data as unknown as Business, source: 'supabase' };
}

export async function getAdvertisingPackages(): Promise<{ items: AdvertisingPackage[]; source: 'supabase' | 'demo' }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return { items: DEMO_PACKAGES, source: 'demo' };
  }

  const { data, error } = await supabase
    .from('advertising_packages')
    .select('id, code, name, monthly_price, description, benefits, active')
    .eq('active', true)
    .order('monthly_price', { ascending: true });

  if (error || !data) {
    console.error('[marketplace] getAdvertisingPackages failed:', error?.message);
    return { items: DEMO_PACKAGES, source: 'demo' };
  }

  return {
    items: (data as Array<AdvertisingPackage & { monthly_price: number }>).map((pkg) => ({
      ...pkg,
      monthly_price: Number(pkg.monthly_price),
      benefits: Array.isArray(pkg.benefits) ? pkg.benefits : [],
    })),
    source: 'supabase',
  };
}

export async function getCategoryCounts(): Promise<Record<string, number>> {
  const counts: Record<string, number> = {};
  const supabase = await createSupabaseServerClient();

  if (!supabase) {
    for (const p of DEMO_PRODUCTS) {
      if (p.approval_status === 'approved' && p.status === 'available') {
        const slug = p.category?.slug;
        if (slug) counts[slug] = (counts[slug] || 0) + 1;
      }
    }
    return counts;
  }

  const { data, error } = await supabase
    .from('products')
    .select('category:product_categories(slug)')
    .eq('approval_status', 'approved')
    .eq('status', 'available');

  if (error || !data) {
    return counts;
  }

  for (const row of data as unknown as Array<{ category?: { slug?: string } | Array<{ slug?: string }> | null }>) {
    const cat = Array.isArray(row.category) ? row.category[0] : row.category;
    const slug = cat?.slug;
    if (slug) counts[slug] = (counts[slug] || 0) + 1;
  }
  return counts;
}

export async function getProductsForBusiness(
  businessId: string,
  ownerId: string | null
): Promise<{ items: Product[]; source: 'supabase' | 'demo' }> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    const items = DEMO_PRODUCTS.filter(
      (p) =>
        p.approval_status === 'approved' &&
        (p.business_id === businessId || (ownerId && p.seller_id === ownerId))
    ).slice(0, 6);
    return { items, source: 'demo' };
  }

  const { data, error } = await supabase
    .from('products')
    .select(
      `
      id, seller_id, business_id, category_id, name, slug, description,
      price, unit, available_quantity, minimum_order_quantity,
      status, approval_status, is_featured, is_demo, location_id,
      created_at, updated_at,
      category:product_categories(id, name, slug),
      location:locations(id, district, town, subcounty),
      seller:profiles(id, full_name, phone, seller_verification_status, district, town),
      images:product_images(id, product_id, storage_path, alt_text, display_order)
    `
    )
    .eq('approval_status', 'approved')
    .eq('business_id', businessId)
    .order('created_at', { ascending: false })
    .limit(6);

  if (error || !data) {
    return { items: [], source: 'supabase' };
  }

  return {
    items: (data as unknown as Product[]).map((row) => ({
      ...row,
      price: Number(row.price),
      available_quantity: Number(row.available_quantity),
      minimum_order_quantity: Number(row.minimum_order_quantity),
    })),
    source: 'supabase',
  };
}

export async function getRelatedBusinesses(
  excludeId: string,
  category: BusinessCategory
): Promise<Business[]> {
  const supabase = await createSupabaseServerClient();
  if (!supabase) {
    return DEMO_BUSINESSES.filter((b) => b.id !== excludeId)
      .sort((a, b) => Number(b.category === category) - Number(a.category === category))
      .slice(0, 3);
  }

  const { data, error } = await supabase
    .from('businesses')
    .select(
      `
      id, owner_id, name, slug, description, category, location_id,
      address_line, phone, email, whatsapp, operating_hours, image_path,
      verification_status, status, is_demo, created_at, updated_at,
      location:locations(id, district, town)
    `
    )
    .eq('status', 'active')
    .neq('id', excludeId)
    .order('created_at', { ascending: false })
    .limit(3);

  if (error || !data) return [];
  return data as unknown as Business[];
}

