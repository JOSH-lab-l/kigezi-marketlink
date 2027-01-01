-- =============================================================================
-- KIGEZI MARKETLINK — MIGRATION 001: INITIAL NORMALIZED SCHEMA
-- Database: Supabase PostgreSQL
-- =============================================================================

create extension if not exists "pgcrypto";
create extension if not exists "pg_trgm";

-- Shared updated_at trigger function
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- 1. Roles
create table if not exists public.roles (
  id uuid primary key default gen_random_uuid(),
  name text not null unique check (name in ('customer', 'seller', 'business_owner', 'advertiser', 'admin')),
  description text not null default '',
  created_at timestamptz not null default now()
);

-- 2. Profiles (1:1 with auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null check (char_length(trim(full_name)) >= 2),
  phone text,
  avatar_url text,
  preferred_locale text not null default 'en' check (preferred_locale in ('en', 'nyn')),
  district text not null default 'Kabale',
  town text,
  account_status text not null default 'active' check (account_status in ('active', 'pending_verification', 'suspended')),
  seller_verification_status text not null default 'none' check (seller_verification_status in ('none', 'pending', 'verified', 'rejected')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_profiles_updated_at
  before update on public.profiles
  for each row execute function public.set_updated_at();

-- 3. User Roles (M:N without duplicate accounts)
create table if not exists public.user_roles (
  user_id uuid not null references public.profiles(id) on delete cascade,
  role_id uuid not null references public.roles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, role_id)
);

-- 4. Locations (Kabale & Greater Kigezi expandable across Uganda)
create table if not exists public.locations (
  id uuid primary key default gen_random_uuid(),
  district text not null,
  subcounty text,
  town text not null,
  village text,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (district, subcounty, town, village)
);

-- 5. Businesses
create table if not exists public.businesses (
  id uuid primary key default gen_random_uuid(),
  owner_id uuid not null references public.profiles(id) on delete cascade,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique,
  description text not null default '',
  category text not null check (category in (
    'agricultural_supplier',
    'grocery_shop',
    'restaurant',
    'hotel',
    'guest_house',
    'tour_operator',
    'transport',
    'agricultural_inputs',
    'other'
  )),
  location_id uuid references public.locations(id) on delete set null,
  address_line text,
  phone text,
  email text,
  whatsapp text,
  operating_hours text,
  image_path text,
  verification_status text not null default 'unverified' check (verification_status in ('unverified', 'pending', 'verified', 'rejected')),
  status text not null default 'active' check (status in ('draft', 'active', 'suspended', 'archived')),
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_businesses_updated_at
  before update on public.businesses
  for each row execute function public.set_updated_at();

-- 6. Business Memberships
create table if not exists public.business_memberships (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references public.businesses(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  membership_role text not null default 'staff' check (membership_role in ('owner', 'manager', 'staff')),
  status text not null default 'active' check (status in ('active', 'invited', 'revoked')),
  created_at timestamptz not null default now(),
  unique (business_id, user_id)
);

-- 7. Product Categories
create table if not exists public.product_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  slug text not null unique,
  description text not null default '',
  image_url text,
  display_order integer not null default 0,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 8. Products
create table if not exists public.products (
  id uuid primary key default gen_random_uuid(),
  seller_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete set null,
  category_id uuid not null references public.product_categories(id) on delete restrict,
  name text not null check (char_length(trim(name)) >= 2),
  slug text not null unique,
  description text not null default '',
  price numeric(14, 2) not null check (price > 0),
  unit text not null check (char_length(trim(unit)) >= 1),
  available_quantity numeric(14, 3) not null default 0 check (available_quantity >= 0),
  minimum_order_quantity numeric(14, 3) not null default 1 check (minimum_order_quantity > 0),
  status text not null default 'available' check (status in ('available', 'out_of_stock', 'archived')),
  approval_status text not null default 'pending' check (approval_status in ('pending', 'approved', 'rejected')),
  is_featured boolean not null default false,
  is_demo boolean not null default false,
  location_id uuid references public.locations(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_products_updated_at
  before update on public.products
  for each row execute function public.set_updated_at();

-- 9. Product Images
create table if not exists public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text not null default '',
  display_order integer not null default 0,
  created_at timestamptz not null default now()
);

-- 10. Orders
create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  buyer_id uuid not null references public.profiles(id) on delete restrict,
  seller_id uuid not null references public.profiles(id) on delete restrict,
  order_number text not null unique,
  status text not null default 'pending' check (status in (
    'pending',
    'accepted',
    'rejected',
    'processing',
    'ready_for_collection',
    'completed',
    'cancelled'
  )),
  total_amount numeric(14, 2) not null check (total_amount >= 0),
  currency text not null default 'UGX' check (currency = 'UGX'),
  payment_method text not null default 'direct_arrangement' check (payment_method in (
    'direct_arrangement',
    'mtn_momo',
    'airtel_money',
    'bank_transfer'
  )),
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'pending', 'verified', 'refunded')),
  delivery_location text,
  buyer_phone text,
  notes text,
  is_demo boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (buyer_id <> seller_id)
);

create trigger trg_orders_updated_at
  before update on public.orders
  for each row execute function public.set_updated_at();

-- 11. Order Items
create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  product_name_snapshot text not null,
  unit_snapshot text not null,
  unit_price_snapshot numeric(14, 2) not null check (unit_price_snapshot > 0),
  quantity numeric(14, 3) not null check (quantity > 0),
  subtotal numeric(14, 2) not null check (subtotal > 0)
);

-- 12. Enquiries
create table if not exists public.enquiries (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.profiles(id) on delete cascade,
  seller_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id) on delete set null,
  message text not null check (char_length(trim(message)) >= 5),
  quantity_requested numeric(14, 3) check (quantity_requested is null or quantity_requested > 0),
  seller_response text,
  status text not null default 'open' check (status in ('open', 'responded', 'closed', 'reported')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_enquiries_updated_at
  before update on public.enquiries
  for each row execute function public.set_updated_at();

-- 13. Favourites (product OR business, no duplicates)
create table if not exists public.favourites (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  product_id uuid references public.products(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete cascade,
  created_at timestamptz not null default now(),
  check (
    (product_id is not null and business_id is null) or
    (product_id is null and business_id is not null)
  )
);

create unique index if not exists idx_favourites_user_product
  on public.favourites(user_id, product_id) where product_id is not null;
create unique index if not exists idx_favourites_user_business
  on public.favourites(user_id, business_id) where business_id is not null;

-- 14. Advertising Packages
create table if not exists public.advertising_packages (
  id uuid primary key default gen_random_uuid(),
  code text not null unique check (code in ('basic', 'standard', 'premium')),
  name text not null unique,
  monthly_price numeric(14, 2) not null check (monthly_price > 0),
  description text not null default '',
  benefits jsonb not null default '[]'::jsonb,
  active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 15. Advertising Campaigns
create table if not exists public.advertising_campaigns (
  id uuid primary key default gen_random_uuid(),
  advertiser_id uuid not null references public.profiles(id) on delete cascade,
  business_id uuid references public.businesses(id) on delete set null,
  package_id uuid not null references public.advertising_packages(id) on delete restrict,
  campaign_name text not null check (char_length(trim(campaign_name)) >= 3),
  banner_image_path text,
  target_url text,
  status text not null default 'pending_review' check (status in ('pending_review', 'approved', 'active', 'rejected', 'expired', 'paused')),
  start_date date,
  end_date date,
  payment_status text not null default 'unpaid' check (payment_status in ('unpaid', 'awaiting_verification', 'verified_paid', 'refunded')),
  payment_reference text,
  impressions integer not null default 0,
  clicks integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger trg_campaigns_updated_at
  before update on public.advertising_campaigns
  for each row execute function public.set_updated_at();

-- 16. Notifications
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  title text not null,
  message text not null,
  type text not null default 'info' check (type in ('info', 'order', 'enquiry', 'approval', 'advertising', 'system')),
  entity_type text,
  entity_id uuid,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

-- 17. Audit Logs
create table if not exists public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  action text not null,
  entity_type text not null,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- 18. Contact Messages (Part 19 persistence)
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(trim(name)) >= 2),
  email text not null,
  phone text,
  subject text not null,
  message text not null check (char_length(trim(message)) >= 10),
  status text not null default 'new' check (status in ('new', 'in_progress', 'resolved')),
  created_at timestamptz not null default now()
);

-- =============================================================================
-- PERFORMANCE INDEXES
-- =============================================================================
create index if not exists idx_products_public_catalog
  on public.products(approval_status, status, category_id, created_at desc);
create index if not exists idx_products_seller on public.products(seller_id);
create index if not exists idx_products_location on public.products(location_id);
create index if not exists idx_products_price on public.products(price);
create index if not exists idx_products_name_trgm on public.products using gin (name gin_trgm_ops);
create index if not exists idx_product_images_product on public.product_images(product_id, display_order);
create index if not exists idx_businesses_category_status on public.businesses(category, status);
create index if not exists idx_businesses_owner on public.businesses(owner_id);
create index if not exists idx_businesses_name_trgm on public.businesses using gin (name gin_trgm_ops);
create index if not exists idx_orders_buyer on public.orders(buyer_id, created_at desc);
create index if not exists idx_orders_seller on public.orders(seller_id, created_at desc);
create index if not exists idx_orders_status on public.orders(status);
create index if not exists idx_order_items_order on public.order_items(order_id);
create index if not exists idx_enquiries_customer on public.enquiries(customer_id, created_at desc);
create index if not exists idx_enquiries_seller on public.enquiries(seller_id, created_at desc);
create index if not exists idx_campaigns_status on public.advertising_campaigns(status, payment_status);
create index if not exists idx_notifications_user_unread on public.notifications(user_id, created_at desc) where read_at is null;
create index if not exists idx_audit_logs_created on public.audit_logs(created_at desc);
