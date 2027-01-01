export type AppRole =
  | 'customer'
  | 'seller'
  | 'business_owner'
  | 'advertiser'
  | 'admin';

export type AccountStatus = 'active' | 'pending_verification' | 'suspended';
export type VerificationStatus = 'none' | 'unverified' | 'pending' | 'verified' | 'rejected';
export type ProductStatus = 'available' | 'out_of_stock' | 'archived';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';
export type BusinessStatus = 'draft' | 'active' | 'suspended' | 'archived';

export type BusinessCategory =
  | 'agricultural_supplier'
  | 'grocery_shop'
  | 'restaurant'
  | 'hotel'
  | 'guest_house'
  | 'tour_operator'
  | 'transport'
  | 'agricultural_inputs'
  | 'other';

export type OrderStatus =
  | 'pending'
  | 'accepted'
  | 'rejected'
  | 'processing'
  | 'ready_for_collection'
  | 'completed'
  | 'cancelled';

export type PaymentMethod =
  | 'direct_arrangement'
  | 'mtn_momo'
  | 'airtel_money'
  | 'bank_transfer';

export type PaymentStatus = 'unpaid' | 'pending' | 'verified' | 'refunded';
export type CampaignPaymentStatus =
  | 'unpaid'
  | 'awaiting_verification'
  | 'verified_paid'
  | 'refunded';

export type CampaignStatus =
  | 'pending_review'
  | 'approved'
  | 'active'
  | 'rejected'
  | 'expired'
  | 'paused';

export interface Profile {
  id: string;
  full_name: string;
  phone: string | null;
  avatar_url: string | null;
  preferred_locale: 'en' | 'nyn';
  district: string;
  town: string | null;
  account_status: AccountStatus;
  seller_verification_status: 'none' | 'pending' | 'verified' | 'rejected';
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  roles?: AppRole[];
}

export interface LocationItem {
  id: string;
  district: string;
  subcounty: string | null;
  town: string;
  village: string | null;
}

export interface ProductCategory {
  id: string;
  name: string;
  slug: string;
  description: string;
  image_url: string | null;
  display_order: number;
  active: boolean;
}

export interface ProductImage {
  id: string;
  product_id: string;
  storage_path: string;
  alt_text: string;
  display_order: number;
}

export interface Product {
  id: string;
  seller_id: string;
  business_id: string | null;
  category_id: string;
  name: string;
  slug: string;
  description: string;
  price: number;
  unit: string;
  available_quantity: number;
  minimum_order_quantity: number;
  status: ProductStatus;
  approval_status: ApprovalStatus;
  is_featured: boolean;
  is_demo: boolean;
  location_id: string | null;
  created_at: string;
  updated_at: string;
  // Joined display fields
  category?: { id: string; name: string; slug: string } | null;
  location?: { id: string; district: string; town: string; subcounty?: string | null } | null;
  seller?: {
    id: string;
    full_name: string;
    phone?: string | null;
    seller_verification_status?: string;
    district?: string;
    town?: string | null;
  } | null;
  images?: ProductImage[];
}

export interface Business {
  id: string;
  owner_id: string;
  name: string;
  slug: string;
  description: string;
  category: BusinessCategory;
  location_id: string | null;
  address_line: string | null;
  phone: string | null;
  email: string | null;
  whatsapp: string | null;
  operating_hours: string | null;
  image_path: string | null;
  verification_status: 'unverified' | 'pending' | 'verified' | 'rejected';
  status: BusinessStatus;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  location?: { id: string; district: string; town: string } | null;
}

export interface OrderItem {
  id: string;
  order_id: string;
  product_id: string | null;
  product_name_snapshot: string;
  unit_snapshot: string;
  unit_price_snapshot: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  buyer_id: string;
  seller_id: string;
  order_number: string;
  status: OrderStatus;
  total_amount: number;
  currency: 'UGX';
  payment_method: PaymentMethod;
  payment_status: PaymentStatus;
  delivery_location: string | null;
  buyer_phone: string | null;
  notes: string | null;
  is_demo: boolean;
  created_at: string;
  updated_at: string;
  items?: OrderItem[];
  buyer?: { id: string; full_name: string; phone?: string | null } | null;
  seller?: { id: string; full_name: string; phone?: string | null } | null;
}

export interface Enquiry {
  id: string;
  customer_id: string;
  seller_id: string;
  product_id: string | null;
  message: string;
  quantity_requested: number | null;
  seller_response: string | null;
  status: 'open' | 'responded' | 'closed' | 'reported';
  created_at: string;
  updated_at: string;
  product?: { id: string; name: string; slug: string } | null;
  customer?: { id: string; full_name: string; phone?: string | null } | null;
  seller?: { id: string; full_name: string; phone?: string | null } | null;
}

export interface AdvertisingPackage {
  id: string;
  code: 'basic' | 'standard' | 'premium';
  name: string;
  monthly_price: number;
  description: string;
  benefits: string[];
  active: boolean;
}

export interface AdvertisingCampaign {
  id: string;
  advertiser_id: string;
  business_id: string | null;
  package_id: string;
  campaign_name: string;
  banner_image_path: string | null;
  target_url: string | null;
  status: CampaignStatus;
  start_date: string | null;
  end_date: string | null;
  payment_status: CampaignPaymentStatus;
  payment_reference: string | null;
  impressions: number;
  clicks: number;
  created_at: string;
  updated_at: string;
  package?: AdvertisingPackage | null;
  business?: { id: string; name: string } | null;
}

export interface AuditLog {
  id: string;
  actor_id: string | null;
  action: string;
  entity_type: string;
  entity_id: string | null;
  metadata: Record<string, unknown>;
  created_at: string;
}

export interface PaginatedResult<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
  source: 'supabase' | 'demo';
}
