import Link from 'next/link';
import { getPublicContactConfig } from '@/lib/supabase/config';

export function SiteFooter() {
  const contact = getPublicContactConfig();
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-line bg-cream/60 text-ink">
      <div className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-4">
          <div className="space-y-3 md:col-span-1">
            <p className="font-display text-lg font-bold tracking-tight text-forest">
              Kigezi MarketLink
            </p>
            <p className="text-sm leading-relaxed text-muted">
              Connecting Kigezi Businesses to Customers Through AI.
            </p>
            <p className="text-xs text-muted">{contact.address}</p>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-ink">Marketplace</p>
            <ul className="space-y-2 text-muted">
              <li><Link href="/marketplace" className="hover:text-forest">Browse Produce</Link></li>
              <li><Link href="/businesses" className="hover:text-forest">Business Directory</Link></li>
              <li><Link href="/ask-kigezi" className="hover:text-forest">Ask Kigezi AI</Link></li>
              <li><Link href="/dashboard/seller" className="hover:text-forest">Sell With Us</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-ink">Company</p>
            <ul className="space-y-2 text-muted">
              <li><Link href="/advertising" className="hover:text-forest">Advertising Packages</Link></li>
              <li><Link href="/about" className="hover:text-forest">About Us</Link></li>
              <li><Link href="/contact" className="hover:text-forest">Contact Support</Link></li>
              <li><Link href="/auth/register" className="hover:text-forest">Create Account</Link></li>
            </ul>
          </div>

          <div className="space-y-2.5 text-sm">
            <p className="font-semibold text-ink">Contact &amp; Legal</p>
            <ul className="space-y-2 text-muted">
              <li>
                {contact.phone ? (
                  <a href={`tel:${contact.phone}`} className="hover:text-forest tabular-nums">{contact.phone}</a>
                ) : (
                  <span>Phone: configured via env</span>
                )}
              </li>
              <li>
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} className="hover:text-forest">{contact.email}</a>
                ) : (
                  <span>Email: configured via env</span>
                )}
              </li>
              <li><Link href="/privacy" className="hover:text-forest">Privacy Policy</Link></li>
              <li><Link href="/terms" className="hover:text-forest">Terms of Use</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-muted sm:flex-row sm:items-center">
          <p>© {year} Kigezi MarketLink. Kabale District, Uganda.</p>
          <p>Currency: UGX · English (Runyankore-Rukiga ready)</p>
        </div>
      </div>
    </footer>
  );
}
