-- =============================================================================
-- KIGEZI MARKETLINK — INITIAL NON-SENSITIVE CONFIGURATION SEED
-- Safe to run in production. Does NOT create fake admin credentials or fake users.
-- =============================================================================

-- 1. Core Roles
insert into public.roles (name, description) values
  ('customer', 'Browse products, save favourites, send enquiries, and place purchase requests.'),
  ('seller', 'Farmers and individual produce sellers managing listings, stock, and incoming orders.'),
  ('business_owner', 'Local businesses listed in the Kigezi directory.'),
  ('advertiser', 'Businesses submitting monthly advertising campaigns.'),
  ('admin', 'Platform administrators managing moderation, verification, and audit logs.')
on conflict (name) do nothing;

-- 2. Initial Kabale District & Greater Kigezi Locations
insert into public.locations (district, subcounty, town, village) values
  ('Kabale', 'Central Division', 'Kabale Town', 'Central'),
  ('Kabale', 'Southern Division', 'Kabale Town', 'Mwanjari'),
  ('Kabale', 'Northern Division', 'Kabale Town', 'Rugarama'),
  ('Kabale', 'Kamuganguzi', 'Katuna', 'Border Town'),
  ('Kabale', 'Kyanamira', 'Kyanamira', 'Muyebe'),
  ('Kabale', 'Rubaya', 'Rubaya', 'Rwanyena'),
  ('Kabale', 'Buhara', 'Buhara', 'Rwenkorongo'),
  ('Kabale', 'Maziba', 'Maziba', 'Kahondo'),
  ('Rubanda', 'Hamurwa', 'Hamurwa', 'Hamurwa Town'),
  ('Rubanda', 'Bufundi', 'Lake Bunyonyi', 'Rutinda'),
  ('Rukiga', 'Muhanga', 'Muhanga', 'Muhanga Town'),
  ('Kisoro', 'Kisoro Municipality', 'Kisoro Town', 'Central'),
  ('Kanungu', 'Kihihi', 'Kihihi', 'Kihihi Town'),
  ('Rukungiri', 'Rukungiri Municipality', 'Rukungiri Town', 'Central')
on conflict do nothing;

-- 3. Agricultural Product Categories
insert into public.product_categories (name, slug, description, display_order, active) values
  ('Irish Potatoes', 'irish-potatoes', 'Highland Irish potatoes harvested from Kabale and Rubanda terraces.', 1, true),
  ('Beans', 'beans', 'Climbing beans, Nambale, and dry mixed beans.', 2, true),
  ('Maize', 'maize', 'Dry maize grain and freshly milled maize flour.', 3, true),
  ('Wheat', 'wheat', 'Kigezi highland wheat grain and wholemeal flour.', 4, true),
  ('Tomatoes', 'tomatoes', 'Fresh vine-ripened tomatoes sold in boxes and baskets.', 5, true),
  ('Cabbages', 'cabbages', 'Crisp highland cabbages for homes, hotels, and restaurants.', 6, true),
  ('Avocados', 'avocados', 'Fresh local and Hass avocados from smallholder orchards.', 7, true),
  ('Bananas', 'bananas', 'Matooke cooking bananas and sweet dessert bananas.', 8, true),
  ('Honey', 'honey', 'Raw unprocessed Kigezi highland forest honey.', 9, true),
  ('Milk', 'milk', 'Fresh farm milk and cultured dairy supply.', 10, true),
  ('Coffee', 'coffee', 'High-altitude Arabica cherries, parchment, and roasted beans.', 11, true),
  ('Other Produce', 'other-produce', 'Carrots, passion fruits, onions, seedlings, and seasonal harvests.', 12, true)
on conflict (slug) do nothing;

-- 4. Official Advertising Packages (UGX)
insert into public.advertising_packages (code, name, monthly_price, description, benefits, active) values
  (
    'basic',
    'Basic',
    10000.00,
    'Ideal for smallholder farmers and new local shops seeking consistent visibility.',
    '["Directory listing highlight", "Up to 1 active promotional card", "Basic monthly impression count"]'::jsonb,
    true
  ),
  (
    'standard',
    'Standard',
    30000.00,
    'Designed for active wholesalers, restaurants, guest houses, and input dealers.',
    '["Marketplace category banner rotation", "Priority placement in directory search", "Up to 3 active promotional cards", "Monthly impressions and clicks summary"]'::jsonb,
    true
  ),
  (
    'premium',
    'Premium',
    50000.00,
    'Built for regional suppliers, hotels, and tour operators scaling across Kigezi.',
    '["Featured homepage placement", "Top rotation across Marketplace and Directory", "Up to 6 promotional cards", "Priority moderation review and campaign insights"]'::jsonb,
    true
  )
on conflict (code) do update set
  monthly_price = excluded.monthly_price,
  description = excluded.description,
  benefits = excluded.benefits,
  active = excluded.active;
