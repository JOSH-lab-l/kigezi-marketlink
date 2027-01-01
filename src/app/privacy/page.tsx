import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Privacy Policy',
};

export default function PrivacyPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-ink">Privacy Policy</h1>
      <p className="text-sm leading-relaxed text-muted">
        Kigezi MarketLink uses Supabase Authentication and PostgreSQL Row Level Security to protect user accounts, orders, enquiries, and private profile images.
      </p>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">Data we collect</h2>
        <p>Account name, email, phone number, district/town location, product listings, business directory submissions, purchase requests, and enquiries submitted through the platform.</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">How Kigezi AI handles prompts</h2>
        <p>Questions sent to Kigezi AI are processed server-side with Google Gemini using stateless requests (no server-side conversation retention) grounded only in public approved catalog items.</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">Access controls</h2>
        <p>Users may access only their own orders, enquiries, favourites, and profile records. Administrative moderation is strictly restricted to provisioned administrator accounts and recorded in audit logs.</p>
      </section>
    </div>
  );
}
