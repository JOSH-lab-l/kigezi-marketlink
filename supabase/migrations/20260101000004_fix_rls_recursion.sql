-- =============================================================================
-- KIGEZI MARKETLINK — MIGRATION 004: FIX RLS RECURSION (42P17) ON UPDATES
-- Cause: profiles_update_own and businesses_update_owner_or_member queried
--        their own tables inside WITH CHECK, triggering PostgreSQL 42P17.
-- Fix:   Use SECURITY DEFINER helper functions (stable, search_path = public)
--        so legitimate owners can update profiles/businesses while remaining
--        unable to self-verify or alter account_status / approval_status.
-- =============================================================================

create or replace function public.get_profile_account_status(_user_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select account_status from public.profiles where id = _user_id;
$$;

create or replace function public.get_profile_seller_verification(_user_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select seller_verification_status from public.profiles where id = _user_id;
$$;

create or replace function public.get_business_verification(_business_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select verification_status from public.businesses where id = _business_id;
$$;

create or replace function public.get_product_approval_status(_product_id uuid)
returns text
language sql
stable
security definer
set search_path = public
as $$
  select approval_status from public.products where id = _product_id;
$$;

create or replace function public.get_product_is_featured(_product_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select is_featured from public.products where id = _product_id;
$$;

create or replace function public.is_business_owner_or_manager(_business_id uuid, _user_id uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.businesses b
    where b.id = _business_id and b.owner_id = _user_id
  ) or exists (
    select 1 from public.business_memberships bm
    where bm.business_id = _business_id
      and bm.user_id = _user_id
      and bm.membership_role in ('owner', 'manager')
      and bm.status = 'active'
  );
$$;

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own" on public.profiles for update to authenticated
  using (id = auth.uid())
  with check (
    id = auth.uid()
    and account_status = public.get_profile_account_status(auth.uid())
    and seller_verification_status = public.get_profile_seller_verification(auth.uid())
  );

drop policy if exists "businesses_public_read_active" on public.businesses;
create policy "businesses_public_read_active" on public.businesses for select
  using (
    status = 'active'
    or owner_id = auth.uid()
    or public.is_admin(auth.uid())
    or public.is_business_owner_or_manager(id, auth.uid())
  );

drop policy if exists "businesses_update_owner_or_member" on public.businesses;
create policy "businesses_update_owner_or_member" on public.businesses for update to authenticated
  using (public.is_business_owner_or_manager(id, auth.uid()))
  with check (
    public.is_business_owner_or_manager(id, auth.uid())
    and verification_status = public.get_business_verification(id)
  );

drop policy if exists "memberships_read_scoped" on public.business_memberships;
create policy "memberships_read_scoped" on public.business_memberships for select to authenticated
  using (
    user_id = auth.uid()
    or public.is_admin(auth.uid())
    or public.is_business_owner_or_manager(business_id, auth.uid())
  );

drop policy if exists "products_seller_update" on public.products;
create policy "products_seller_update" on public.products for update to authenticated
  using (seller_id = auth.uid())
  with check (
    seller_id = auth.uid()
    and approval_status = public.get_product_approval_status(id)
    and is_featured = public.get_product_is_featured(id)
  );
