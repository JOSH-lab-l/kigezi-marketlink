import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Terms of Use',
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-3xl space-y-6 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-3xl font-bold text-ink">Terms of Use</h1>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">Marketplace listings</h2>
        <p>Sellers are responsible for accurate UGX pricing, measurement units, stock availability, and honest produce descriptions. Listings require administrator approval before appearing publicly.</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">Orders and payments</h2>
        <p>Initial transactions are arranged directly between buyers and sellers. Kigezi MarketLink does not process online Mobile Money payments until a verified payment provider is officially integrated and announced.</p>
      </section>
      <section className="space-y-2 text-sm leading-relaxed text-muted">
        <h2 className="font-display text-lg font-semibold text-ink">Advertising subscriptions</h2>
        <p>Monthly advertising packages (Basic UGX 10,000, Standard UGX 30,000, Premium UGX 50,000) require moderator approval and verified payment confirmation before activation.</p>
      </section>
    </div>
  );
}
