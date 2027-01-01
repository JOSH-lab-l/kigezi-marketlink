import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getPublicContactConfig } from '@/lib/supabase/config';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { buttonClasses } from '@/components/ui/Button';

export function SiteFooter() {
  const contact = getPublicContactConfig();
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-ivory">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-12">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              aria-label="Kigezi MarketLink Home"
            >
              <BrandLogo tone="light" size="footer" />
            </Link>
            <p className="max-w-[340px] text-sm leading-relaxed text-white/70">
              Connecting Kigezi businesses to customers through AI. Starting in Kabale, with the wider region in mind.
            </p>
            <div className="pt-1">
              <Link
                href="/contact"
                className={buttonClasses({ variant: 'primary', size: 'md' })}
              >
                <span>Send us an enquiry</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-display text-[15px] font-semibold tracking-normal text-white">
              Explore
            </h2>
            <nav aria-label="Footer navigation" className="mt-4 flex flex-col items-start gap-2 text-sm text-white/75">
              <Link href="/marketplace" className="editorial-link hover:text-gold">
                Marketplace
              </Link>
              <Link href="/businesses" className="editorial-link hover:text-gold">
                Business directory
              </Link>
              <Link href="/advertising" className="editorial-link hover:text-gold">
                Advertise
              </Link>
              <Link href="/ask-kigezi" className="editorial-link hover:text-gold">
                Ask Kigezi AI
              </Link>
              <Link href="/about" className="editorial-link hover:text-gold">
                About
              </Link>
            </nav>
          </div>

          <div>
            <h2 className="font-display text-[15px] font-semibold tracking-normal text-white">
              Get in touch
            </h2>
            <div className="mt-4 flex flex-col items-start gap-2.5 text-sm text-white/75">
              <p>{contact.address}</p>
              {contact.phone ? (
                <a href={`tel:${contact.phone}`} className="editorial-link tabular-nums hover:text-gold">
                  {contact.phone}
                </a>
              ) : (
                <Link href="/contact" className="editorial-link hover:text-gold">
                  Contact support form
                </Link>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="editorial-link hover:text-gold break-all">
                  {contact.email}
                </a>
              )}
              <div className="mt-2 flex flex-wrap gap-4 pt-2 text-xs text-white/60">
                <Link href="/privacy" className="editorial-link hover:text-white">
                  Privacy policy
                </Link>
                <Link href="/terms" className="editorial-link hover:text-white">
                  Terms of use
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-5 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>© {year} Kigezi MarketLink. Local connections. Wider possibilities.</p>
          <p>Currency: UGX · English (Runyankore-Rukiga ready)</p>
        </div>
      </div>
    </footer>
  );
}
