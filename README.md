# Kigezi MarketLink

**Connecting Kigezi Businesses to Customers Through AI.**

A full-stack digital agricultural and business marketplace built with **Next.js (App Router, TypeScript, Tailwind CSS)**, **Supabase** (PostgreSQL, Authentication, Storage, Row Level Security), and **Google Gemini AI** (`@google/genai`) for Kabale District and the greater Kigezi region of Uganda.

- **Currency:** Ugandan Shillings (`UGX`)
- **Primary language:** English (architecture prepared for Runyankore-Rukiga `nyn`)
- **Exclusively Supabase:** Zero Firebase, Cloud SQL, MongoDB, Django, or Python backend dependencies.

---

## Pages Implemented

| Route | Purpose |
| --- | --- |
| `/` | Homepage with Kabale hero search, featured produce, categories, Kigezi AI spotlight, directory preview, and advertising packages |
| `/marketplace` | Searchable agricultural marketplace with category, district, price sort, availability filters, and pagination |
| `/products/[slug]` | Product detail gallery, stock/MOQ validation, purchase request form, enquiry form, favourites, and WhatsApp link |
| `/businesses` | Searchable local business directory across all 9 categories |
| `/businesses/[slug]` | Business profile with honest verification state and contact actions |
| `/advertising` | Official UGX packages (Basic UGX 10,000 / Standard UGX 30,000 / Premium UGX 50,000) and campaign application form |
| `/ask-kigezi` | Grounded Kigezi AI chat assistant with kawaii mascot illustration and real listing links |
| `/about` | Mission, regional focus, and live environment configuration status |
| `/contact` | Contact form persisted to `contact_messages` + env-configured contact channels |
| `/privacy`, `/terms` | Legal policies |
| `/auth/login`, `/auth/register`, `/auth/forgot-password`, `/auth/callback` | Supabase Auth flows (no public admin registration) |
| `/dashboard` | Customer overview, order history, enquiries, favourites count |
| `/dashboard/seller` | Seller Studio: publish/archive listings, accept/reject/complete orders, reply to enquiries |
| `/dashboard/business` | Register local business listing (defaults to pending verification) |
| `/dashboard/profile` | Editable profile & locale preference |
| `/admin` | Strictly admin-authorized moderation console, business verification, ad approval/payment verification, and audit logs |

---

## API Routes (`/api/v1`)

| Method & Path | Description |
| --- | --- |
| `GET /api/v1/health` | Service status and boolean integration flags (never leaks secrets) |
| `GET /api/v1/products` | Paginated, filtered public catalog of approved available listings |
| `POST /api/v1/products` | Seller/business owner creates pending listing (Zod validated) |
| `GET/PATCH/DELETE /api/v1/products/[id]` | Detail, owner/admin edit, owner/admin archive |
| `GET/POST /api/v1/businesses` | Searchable directory and business registration |
| `GET/POST /api/v1/orders` | Scoped orders list and transaction-safe `place_order_atomic` RPC |
| `PATCH /api/v1/orders/[id]/status` | Atomic status transition + stock restoration on reject/cancel |
| `GET/POST/PATCH /api/v1/enquiries` | Scoped customer/seller enquiries and replies |
| `GET/POST/DELETE /api/v1/favourites` | Save/remove product or business favourites |
| `GET/POST /api/v1/advertising/campaigns` | Campaign listing and applications (never auto-marked paid) |
| `POST /api/v1/contact` | Rate-limited contact enquiry persistence |
| `GET/PATCH /api/v1/profile` | Own profile read/update (allowlisted fields only) |
| `POST /api/v1/admin/moderation` | Admin-only moderation writing `audit_logs` |
| `POST /api/v1/ai/chat` | Rate-limited server-side Gemini (`gemini-helium`) grounded in live catalog |

---

## Environment Variables

Copy `.env.example` to `.env.local` and configure:

```env
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=
GEMINI_API_KEY=
NEXT_PUBLIC_SITE_URL=
NEXT_PUBLIC_CONTACT_PHONE=
NEXT_PUBLIC_CONTACT_WHATSAPP=
NEXT_PUBLIC_CONTACT_EMAIL=
NEXT_PUBLIC_OFFICE_ADDRESS=
```

Never commit `.env.local` or real credentials.

---

## Step-by-Step Supabase Setup

1. Create a new project at [supabase.com](https://supabase.com).
2. In **Project Settings → API**, copy your **Project URL** (`NEXT_PUBLIC_SUPABASE_URL`), **anon public key** (`NEXT_PUBLIC_SUPABASE_ANON_KEY`), and **service_role key** (`SUPABASE_SERVICE_ROLE_KEY`, server-only).
3. Run the SQL files in order inside the **Supabase SQL Editor** (or via Supabase CLI `supabase db push`):
   - `supabase/migrations/20260101000001_initial_schema.sql` (18 tables + indexes)
   - `supabase/migrations/20260101000002_rls_and_functions.sql` (RLS, role helpers, auth trigger, atomic order RPCs)
   - `supabase/migrations/20260101000003_storage_buckets.sql` (4 storage buckets + object RLS)
   - `supabase/seed.sql` (roles, Kabale/Kigezi locations, 12 categories, UGX 10k/30k/50k ad packages)
4. In **Authentication → URL Configuration**:
   - Set **Site URL** to your production domain (or `http://localhost:3000` locally).
   - Add `<SITE_URL>/auth/callback` to **Redirect URLs**.
5. **Provision the first administrator securely** (after registering your user via `/auth/register` and verifying email):
   ```sql
   insert into public.user_roles (user_id, role_id)
   select u.id, r.id
   from auth.users u
   cross join public.roles r
   where u.email = 'your-admin@example.com'
     and r.name = 'admin'
   on conflict do nothing;
   ```

---

## Local Development & Verification

```bash
npm install
npm run typecheck   # TypeScript verification
npm test            # Automated domain, migration & security tests
npm run build       # Production Next.js build
npm run dev         # Starts on http://0.0.0.0:3000
```

When Supabase env vars are absent, public pages display a clearly labelled **Demonstration Preview Catalog** and write endpoints honestly return `503` without simulating persistence. When `GEMINI_API_KEY` is absent, `/ask-kigezi` returns matching catalog items and an explicit `503` configuration notice.

---

## Vercel Deployment

1. Push the repository to GitHub (`JOSH-lab-l/kigezi-marketlink`).
2. Import the repository into [Vercel](https://vercel.com).
3. Add all required environment variables from `.env.example` in **Project Settings → Environment Variables**.
4. Deploy and update Supabase **Redirect URLs** with your Vercel URL (`https://<domain>/auth/callback`).
5. Verify `GET /api/v1/health` shows `true` for all configured integrations.

---

## Future Expansion Notes

- **Mobile Money (MTN MoMo / Airtel Money):** `orders.payment_method` and `advertising_campaigns.payment_status` already model payment verification states without simulating live charges.
- **Runyankore-Rukiga (`nyn`):** Locale dictionary scaffold lives in `src/lib/i18n/messages.ts`.