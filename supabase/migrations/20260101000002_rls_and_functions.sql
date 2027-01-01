-- =============================================================================
-- KIGEZI MARKETLINK — MIGRATION 002: SECURITY HELPERS, ATOMIC FUNCTIONS & RLS
-- =============================================================================

-- Security-definer role check helpers
create or replace function public.has_role(_user_id uuid, _role_name text)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1
    from public.user_roles ur
    join public.roles r on r.id = ur.role_id
    where ur.user_id = _user_id
      and r.name = _role_name
  );
$$;

create or replace function public.is_admin(_user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select public.has_role(_user_id, 'admin');
$$;

-- New Auth User trigger: create profile + assign safe default roles only (NEVER admin)
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_full_name text;
  v_phone text;
  v_requested_role text;
  v_customer_role_id uuid;
  v_extra_role_id uuid;
begin
  v_full_name := coalesce(nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''), split_part(new.email, '@', 1));
  v_phone := nullif(trim(new.raw_user_meta_data ->> 'phone'), '');
  v_requested_role := lower(coalesce(new.raw_user_meta_data ->> 'intended_role', 'customer'));

  insert into public.profiles (id, full_name, phone)
  values (new.id, v_full_name, v_phone)
  on conflict (id) do nothing;

  select id into v_customer_role_id from public.roles where name = 'customer';
  if v_customer_role_id is not null then
    insert into public.user_roles (user_id, role_id)
    values (new.id, v_customer_role_id)
    on conflict do nothing;
  end if;

  -- Allow only non-privileged self-selected roles (explicitly NEVER admin)
  if v_requested_role in ('seller', 'business_owner', 'advertiser') then
    select id into v_extra_role_id from public.roles where name = v_requested_role;
    if v_extra_role_id is not null then
      insert into public.user_roles (user_id, role_id)
      values (new.id, v_extra_role_id)
      on conflict do nothing;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================================
-- ATOMIC ORDER CREATION (Prevents overselling & client price tampering)
-- =============================================================================
create or replace function public.place_order_atomic(
  p_buyer_id uuid,
  p_product_id uuid,
  p_quantity numeric,
  p_delivery_location text default null,
  p_buyer_phone text default null,
  p_notes text default null
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_product public.products%rowtype;
  v_subtotal numeric(14, 2);
  v_order public.orders%rowtype;
  v_order_number text;
begin
  if p_buyer_id is null or auth.uid() is distinct from p_buyer_id then
    raise exception 'Unauthorized order request';
  end if;

  if p_quantity is null or p_quantity <= 0 then
    raise exception 'Quantity must be greater than zero';
  end if;

  -- Lock product row to serialize concurrent orders and eliminate overselling
  select * into v_product
  from public.products
  where id = p_product_id
  for update;

  if not found then
    raise exception 'Product not found';
  end if;

  if v_product.approval_status <> 'approved' or v_product.status <> 'available' then
    raise exception 'Product is not currently available for ordering';
  end if;

  if v_product.seller_id = p_buyer_id then
    raise exception 'You cannot order your own product listing';
  end if;

  if p_quantity < v_product.minimum_order_quantity then
    raise exception 'Requested quantity is below minimum order quantity of % %', v_product.minimum_order_quantity, v_product.unit;
  end if;

  if p_quantity > v_product.available_quantity then
    raise exception 'Insufficient stock available (% % remaining)', v_product.available_quantity, v_product.unit;
  end if;

  v_subtotal := round(v_product.price * p_quantity, 2);
  v_order_number := 'KML-' || to_char(now(), 'YYYYMMDD') || '-' || upper(substring(replace(gen_random_uuid()::text, '-', ''), 1, 6));

  update public.products
  set available_quantity = available_quantity - p_quantity,
      status = case when (available_quantity - p_quantity) <= 0 then 'out_of_stock' else 'available' end
  where id = v_product.id;

  insert into public.orders (
    buyer_id,
    seller_id,
    order_number,
    status,
    total_amount,
    currency,
    payment_method,
    payment_status,
    delivery_location,
    buyer_phone,
    notes
  ) values (
    p_buyer_id,
    v_product.seller_id,
    v_order_number,
    'pending',
    v_subtotal,
    'UGX',
    'direct_arrangement',
    'unpaid',
    p_delivery_location,
    p_buyer_phone,
    p_notes
  ) returning * into v_order;

  insert into public.order_items (
    order_id,
    product_id,
    product_name_snapshot,
    unit_snapshot,
    unit_price_snapshot,
    quantity,
    subtotal
  ) values (
    v_order.id,
    v_product.id,
    v_product.name,
    v_product.unit,
    v_product.price,
    p_quantity,
    v_subtotal
  );

  insert into public.notifications (user_id, title, message, type, entity_type, entity_id)
  values (
    v_product.seller_id,
    'New Purchase Request',
    format('Order %s for %s %s of %s', v_order.order_number, p_quantity, v_product.unit, v_product.name),
    'order',
    'order',
    v_order.id
  );

  return v_order;
end;
$$;

-- =============================================================================
-- ATOMIC ORDER STATUS TRANSITION (Restores stock on cancel/reject)
-- =============================================================================
create or replace function public.transition_order_status(
  p_order_id uuid,
  p_new_status text
)
returns public.orders
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor uuid := auth.uid();
  v_order public.orders%rowtype;
  v_item record;
  v_is_admin boolean;
begin
  if v_actor is null then
    raise exception 'Authentication required';
  end if;

  v_is_admin := public.is_admin(v_actor);

  select * into v_order
  from public.orders
  where id = p_order_id
  for update;

  if not found then
    raise exception 'Order not found';
  end if;

  if v_order.status in ('completed', 'rejected', 'cancelled') then
    raise exception 'Order is already finalized as %', v_order.status;
  end if;

  if p_new_status = 'cancelled' then
    if not (v_actor = v_order.buyer_id and v_order.status in ('pending', 'accepted')) and not v_is_admin then
      raise exception 'Only the buyer (while pending/accepted) or admin may cancel this order';
    end if;
  elsif p_new_status in ('accepted', 'rejected', 'processing', 'ready_for_collection', 'completed') then
    if v_actor <> v_order.seller_id and not v_is_admin then
      raise exception 'Only the assigned seller or admin may update order status';
    end if;
  else
    raise exception 'Unsupported order status transition';
  end if;

  -- Restore inventory when rejected or cancelled
  if p_new_status in ('rejected', 'cancelled') then
    for v_item in select product_id, quantity from public.order_items where order_id = v_order.id and product_id is not null loop
      update public.products
      set available_quantity = available_quantity + v_item.quantity,
          status = case when status = 'out_of_stock' then 'available' else status end
      where id = v_item.product_id;
    end loop;
  end if;

  update public.orders
  set status = p_new_status
  where id = v_order.id
  returning * into v_order;

  insert into public.notifications (user_id, title, message, type, entity_type, entity_id)
  values (
    case when v_actor = v_order.seller_id then v_order.buyer_id else v_order.seller_id end,
    'Order Status Updated',
    format('Order %s is now %s', v_order.order_number, replace(p_new_status, '_', ' ')),
    'order',
    'order',
    v_order.id
  );

  if v_is_admin then
    insert into public.audit_logs (actor_id, action, entity_type, entity_id, metadata)
    values (v_actor, 'order_status_updated', 'order', v_order.id::text, jsonb_build_object('new_status', p_new_status));
  end if;

  return v_order;
end;
$$;

-- =============================================================================
-- ENABLE ROW LEVEL SECURITY ON ALL TABLES
-- =============================================================================
alter table public.roles enable row level security;
alter table public.profiles enable row level security;
alter table public.user_roles enable row level security;
alter table public.locations enable row level security;
alter table public.businesses enable row level security;
alter table public.business_memberships enable row level security;
alter table public.product_categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.enquiries enable row level security;
alter table public.favourites enable row level security;
alter table public.advertising_packages enable row level security;
alter table public.advertising_campaigns enable row level security;
alter table public.notifications enable row level security;
alter table public.audit_logs enable row level security;
alter table public.contact_messages enable row level security;

-- Roles: readable by authenticated users, mutable only by admin
create policy "roles_read_authenticated" on public.roles for select to authenticated using (true);
create policy "roles_admin_all" on public.roles for all to authenticated using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Profiles
create policy "profiles_read_own_or_admin" on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin(auth.uid()));
create policy "profiles_public_seller_names" on public.profiles for select to anon, authenticated
  using (exists (select 1 from public.products p where p.seller_id = profiles.id and p.approval_status = 'approved' and p.status = 'available'));
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid() and account_status = (select p.account_status from public.profiles p where p.id = auth.uid())
    and seller_verification_status = (select p.seller_verification_status from public.profiles p where p.id = auth.uid()));
create policy "profiles_admin_all" on public.profiles for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- User Roles: users read own; NEVER allow self-granting admin
create policy "user_roles_read_own_or_admin" on public.user_roles for select to authenticated
  using (user_id = auth.uid() or public.is_admin(auth.uid()));
create policy "user_roles_admin_manage" on public.user_roles for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Locations & Categories: public read, admin write
create policy "locations_public_read" on public.locations for select using (true);
create policy "locations_admin_write" on public.locations for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "categories_public_read" on public.product_categories for select using (active = true or public.is_admin(auth.uid()));
create policy "categories_admin_write" on public.product_categories for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Businesses
create policy "businesses_public_read_active" on public.businesses for select
  using (status = 'active' or owner_id = auth.uid() or public.is_admin(auth.uid()) or exists (
    select 1 from public.business_memberships bm where bm.business_id = businesses.id and bm.user_id = auth.uid() and bm.status = 'active'
  ));
create policy "businesses_insert_owner" on public.businesses for insert to authenticated
  with check (owner_id = auth.uid() and verification_status in ('unverified', 'pending'));
create policy "businesses_update_owner_or_member" on public.businesses for update to authenticated
  using (owner_id = auth.uid() or exists (
    select 1 from public.business_memberships bm where bm.business_id = businesses.id and bm.user_id = auth.uid() and bm.membership_role in ('owner', 'manager') and bm.status = 'active'
  ))
  with check (verification_status = (select b.verification_status from public.businesses b where b.id = businesses.id));
create policy "businesses_admin_all" on public.businesses for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Business Memberships
create policy "memberships_read_scoped" on public.business_memberships for select to authenticated
  using (user_id = auth.uid() or public.is_admin(auth.uid()) or exists (
    select 1 from public.businesses b where b.id = business_memberships.business_id and b.owner_id = auth.uid()
  ));
create policy "memberships_owner_manage" on public.business_memberships for all to authenticated
  using (public.is_admin(auth.uid()) or exists (
    select 1 from public.businesses b where b.id = business_memberships.business_id and b.owner_id = auth.uid()
  ))
  with check (public.is_admin(auth.uid()) or exists (
    select 1 from public.businesses b where b.id = business_memberships.business_id and b.owner_id = auth.uid()
  ));

-- Products: public sees ONLY approved & available listings
create policy "products_public_read_approved" on public.products for select
  using ((approval_status = 'approved' and status = 'available') or seller_id = auth.uid() or public.is_admin(auth.uid()));
create policy "products_seller_insert" on public.products for insert to authenticated
  with check (seller_id = auth.uid() and approval_status = 'pending' and is_featured = false);
create policy "products_seller_update" on public.products for update to authenticated
  using (seller_id = auth.uid())
  with check (seller_id = auth.uid() and approval_status = (select p.approval_status from public.products p where p.id = products.id)
    and is_featured = (select p.is_featured from public.products p where p.id = products.id));
create policy "products_seller_delete" on public.products for delete to authenticated
  using (seller_id = auth.uid() or public.is_admin(auth.uid()));
create policy "products_admin_all" on public.products for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Product Images
create policy "product_images_read" on public.product_images for select
  using (exists (select 1 from public.products p where p.id = product_images.product_id and ((p.approval_status = 'approved' and p.status = 'available') or p.seller_id = auth.uid() or public.is_admin(auth.uid()))));
create policy "product_images_seller_write" on public.product_images for all to authenticated
  using (public.is_admin(auth.uid()) or exists (select 1 from public.products p where p.id = product_images.product_id and p.seller_id = auth.uid()))
  with check (public.is_admin(auth.uid()) or exists (select 1 from public.products p where p.id = product_images.product_id and p.seller_id = auth.uid()));

-- Orders & Order Items (writes go through atomic RPCs)
create policy "orders_read_participant" on public.orders for select to authenticated
  using (buyer_id = auth.uid() or seller_id = auth.uid() or public.is_admin(auth.uid()));
create policy "order_items_read_participant" on public.order_items for select to authenticated
  using (exists (select 1 from public.orders o where o.id = order_items.order_id and (o.buyer_id = auth.uid() or o.seller_id = auth.uid() or public.is_admin(auth.uid()))));

-- Enquiries
create policy "enquiries_read_scoped" on public.enquiries for select to authenticated
  using (customer_id = auth.uid() or seller_id = auth.uid() or public.is_admin(auth.uid()));
create policy "enquiries_insert_customer" on public.enquiries for insert to authenticated
  with check (customer_id = auth.uid() and customer_id <> seller_id);
create policy "enquiries_update_seller_or_admin" on public.enquiries for update to authenticated
  using (seller_id = auth.uid() or public.is_admin(auth.uid()))
  with check (seller_id = auth.uid() or public.is_admin(auth.uid()));

-- Favourites
create policy "favourites_own_all" on public.favourites for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Advertising Packages & Campaigns
create policy "ad_packages_public_read" on public.advertising_packages for select using (active = true or public.is_admin(auth.uid()));
create policy "ad_packages_admin_write" on public.advertising_packages for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

create policy "campaigns_read_scoped" on public.advertising_campaigns for select to authenticated
  using (advertiser_id = auth.uid() or public.is_admin(auth.uid()));
create policy "campaigns_public_read_active" on public.advertising_campaigns for select to anon, authenticated
  using (status = 'active' and payment_status = 'verified_paid');
create policy "campaigns_insert_advertiser" on public.advertising_campaigns for insert to authenticated
  with check (advertiser_id = auth.uid() and status = 'pending_review' and payment_status in ('unpaid', 'awaiting_verification'));
create policy "campaigns_admin_all" on public.advertising_campaigns for all to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));

-- Notifications
create policy "notifications_read_own" on public.notifications for select to authenticated
  using (user_id = auth.uid() or public.is_admin(auth.uid()));
create policy "notifications_update_own" on public.notifications for update to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Audit Logs: admin read only
create policy "audit_logs_admin_read" on public.audit_logs for select to authenticated
  using (public.is_admin(auth.uid()));
create policy "audit_logs_admin_insert" on public.audit_logs for insert to authenticated
  with check (public.is_admin(auth.uid()));

-- Contact Messages: public insert, admin read/update
create policy "contact_messages_public_insert" on public.contact_messages for insert to anon, authenticated
  with check (true);
create policy "contact_messages_admin_read_update" on public.contact_messages for select to authenticated
  using (public.is_admin(auth.uid()));
create policy "contact_messages_admin_update" on public.contact_messages for update to authenticated
  using (public.is_admin(auth.uid())) with check (public.is_admin(auth.uid()));
