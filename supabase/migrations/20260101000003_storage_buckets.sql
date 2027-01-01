-- =============================================================================
-- KIGEZI MARKETLINK — MIGRATION 003: SUPABASE STORAGE BUCKETS & POLICIES
-- =============================================================================

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('product-images', 'product-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('business-images', 'business-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp']),
  ('profile-images', 'profile-images', false, 2097152, array['image/jpeg', 'image/png', 'image/webp']),
  ('advertising-images', 'advertising-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update set
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Public read policies for marketplace/business/ad imagery
create policy "public_read_product_images" on storage.objects for select
  using (bucket_id = 'product-images');
create policy "public_read_business_images" on storage.objects for select
  using (bucket_id = 'business-images');
create policy "public_read_advertising_images" on storage.objects for select
  using (bucket_id = 'advertising-images');

-- Authenticated user-scoped upload policies (folder prefix must match auth.uid())
create policy "auth_upload_product_images" on storage.objects for insert to authenticated
  with check (bucket_id = 'product-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "auth_delete_own_product_images" on storage.objects for delete to authenticated
  using (bucket_id = 'product-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin(auth.uid())));

create policy "auth_upload_business_images" on storage.objects for insert to authenticated
  with check (bucket_id = 'business-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "auth_delete_own_business_images" on storage.objects for delete to authenticated
  using (bucket_id = 'business-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin(auth.uid())));

create policy "auth_upload_advertising_images" on storage.objects for insert to authenticated
  with check (bucket_id = 'advertising-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "auth_delete_own_advertising_images" on storage.objects for delete to authenticated
  using (bucket_id = 'advertising-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin(auth.uid())));

-- Private profile-images bucket: owner or admin only
create policy "own_read_profile_images" on storage.objects for select to authenticated
  using (bucket_id = 'profile-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin(auth.uid())));
create policy "own_upload_profile_images" on storage.objects for insert to authenticated
  with check (bucket_id = 'profile-images' and (storage.foldername(name))[1] = auth.uid()::text);
create policy "own_delete_profile_images" on storage.objects for delete to authenticated
  using (bucket_id = 'profile-images' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_admin(auth.uid())));
