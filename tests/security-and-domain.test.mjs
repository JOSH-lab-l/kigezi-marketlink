import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();

function readText(relPath) {
  return fs.readFileSync(path.join(ROOT, relPath), 'utf8');
}

function walkFiles(dir, result = []) {
  if (!fs.existsSync(dir)) return result;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (['node_modules', '.next', '.git'].includes(entry.name)) continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) walkFiles(full, result);
    else result.push(full);
  }
  return result;
}

test('package.json contains zero prohibited technologies (Firebase, Cloud SQL, Django, MongoDB)', () => {
  const pkg = JSON.parse(readText('package.json'));
  const allDeps = Object.keys({ ...pkg.dependencies, ...pkg.devDependencies });
  const bannedPatterns = [/firebase/i, /firestore/i, /cloudsql/i, /mongoose/i, /mongodb/i, /drizzle/i, /prisma/i, /django/i];
  for (const dep of allDeps) {
    for (const pattern of bannedPatterns) {
      assert.equal(pattern.test(dep), false, `Found prohibited dependency: ${dep}`);
    }
  }
  assert.ok(allDeps.includes('@supabase/supabase-js'), 'Supabase JS client must be installed');
  assert.ok(allDeps.includes('@supabase/ssr'), 'Supabase SSR client must be installed');
  assert.ok(allDeps.includes('@google/genai'), '@google/genai SDK must be installed');
});

test('source files never import prohibited packages or leak server secrets to client components', () => {
  const files = walkFiles(path.join(ROOT, 'src'));
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);

    assert.equal(/from ['"]firebase/i.test(content), false, `Firebase import found in ${rel}`);
    assert.equal(/from ['"]@google\/generative-ai/i.test(content), false, `Legacy Gemini SDK found in ${rel}`);

    const isClientComponent = content.startsWith("'use client'") || content.startsWith('"use client"');
    if (isClientComponent) {
      assert.equal(
        content.includes('SUPABASE_SERVICE_ROLE_KEY'),
        false,
        `Service role key referenced in client component: ${rel}`
      );
      assert.equal(
        content.includes('GEMINI_API_KEY'),
        false,
        `Gemini API key referenced in client component: ${rel}`
      );
      assert.equal(
        content.includes('@google/genai'),
        false,
        `@google/genai imported in client component: ${rel}`
      );
    }
  }
});

test('Supabase migrations define all required tables, RLS policies, and atomic stock lock', () => {
  const schema = readText('supabase/migrations/20260101000001_initial_schema.sql');
  const rls = readText('supabase/migrations/20260101000002_rls_and_functions.sql');
  const storage = readText('supabase/migrations/20260101000003_storage_buckets.sql');

  const requiredTables = [
    'profiles',
    'roles',
    'user_roles',
    'locations',
    'businesses',
    'business_memberships',
    'product_categories',
    'products',
    'product_images',
    'orders',
    'order_items',
    'enquiries',
    'favourites',
    'advertising_packages',
    'advertising_campaigns',
    'notifications',
    'audit_logs',
    'contact_messages',
  ];

  for (const tbl of requiredTables) {
    assert.ok(
      schema.includes(`create table if not exists public.${tbl}`),
      `Missing table public.${tbl} in migration 001`
    );
    assert.ok(
      rls.includes(`alter table public.${tbl} enable row level security`),
      `RLS not enabled on public.${tbl} in migration 002`
    );
  }

  assert.ok(rls.includes('for update;'), 'Atomic order function must lock product rows FOR UPDATE');
  assert.ok(
    rls.includes("if v_requested_role in ('seller', 'business_owner', 'advertiser')"),
    'New user trigger must never allow self-assigning admin role'
  );
  for (const bucket of ['product-images', 'business-images', 'profile-images', 'advertising-images']) {
    assert.ok(storage.includes(`'${bucket}'`), `Missing storage bucket ${bucket}`);
  }
});

test('seed.sql configures official UGX advertising packages (10k, 30k, 50k) and no hardcoded admin users', () => {
  const seed = readText('supabase/seed.sql');
  assert.ok(seed.includes('10000.00'), 'Missing UGX 10,000 Basic package');
  assert.ok(seed.includes('30000.00'), 'Missing UGX 30,000 Standard package');
  assert.ok(seed.includes('50000.00'), 'Missing UGX 50,000 Premium package');
  assert.equal(/insert into auth\.users/i.test(seed), false, 'seed.sql must not seed hardcoded auth users');
});

test('.env.example documents required keys with empty values only', () => {
  const env = readText('.env.example');
  const expectedKeys = [
    'NEXT_PUBLIC_SUPABASE_URL=',
    'NEXT_PUBLIC_SUPABASE_ANON_KEY=',
    'SUPABASE_SERVICE_ROLE_KEY=',
    'GEMINI_API_KEY=',
    'NEXT_PUBLIC_SITE_URL=',
  ];
  for (const line of expectedKeys) {
    assert.ok(env.includes(line), `Missing ${line} in .env.example`);
  }
  assert.equal(/AIza[0-9A-Za-z_-]{20,}/.test(env), false, 'No real keys allowed in .env.example');
});

test('format and permission modules enforce expected security boundaries', () => {
  const rbac = readText('src/lib/permissions/rbac.ts');
  assert.equal(
    rbac.includes("'admin',\n];") && rbac.indexOf("'admin'") < rbac.indexOf('isSelfAssignableRole'),
    false,
    'admin must never appear in SELF_ASSIGNABLE_ROLES'
  );
  assert.ok(
    rbac.includes("['image/jpeg', 'image/png', 'image/webp']"),
    'Image uploads must restrict MIME types'
  );

  const registerPage = readText('src/app/auth/register/page.tsx');
  assert.equal(
    registerPage.includes('value="admin"'),
    false,
    'Public register form must not offer admin role'
  );
});

test('Gemini AI route uses server-side Interactions API with rate limiting and grounded rules', () => {
  const geminiLib = readText('src/lib/ai/gemini.ts');
  const aiRoute = readText('src/app/api/v1/ai/chat/route.ts');

  assert.ok(geminiLib.includes('ai.interactions.create'), 'Must use Interactions API');
  assert.ok(geminiLib.includes("store: false"), 'Must use stateless store: false');
  assert.ok(geminiLib.includes("gemini-helium"), 'Must use approved gemini-helium model');
  assert.ok(geminiLib.includes('NEVER invent sellers'), 'Must enforce anti-hallucination system instructions');
  assert.ok(aiRoute.includes('checkRateLimit'), 'AI route must enforce rate limiting');
});

test('advertising campaign API never marks campaigns as paid automatically', () => {
  const route = readText('src/app/api/v1/advertising/campaigns/route.ts');
  assert.equal(route.includes("payment_status: 'verified_paid'"), false, 'Campaign creation must never self-verify payment');
  assert.ok(route.includes("status: 'pending_review'"), 'Campaign creation must start as pending_review');
});
