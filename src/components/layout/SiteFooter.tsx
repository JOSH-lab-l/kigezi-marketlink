import Link from 'next/link';
import { ArrowUpRight } from 'lucide-react';
import { getServerI18n } from '@/i18n/server';
import { getPublicContactConfig } from '@/lib/supabase/config';
import { BrandLogo } from '@/components/layout/BrandLogo';
import { buttonClasses } from '@/components/ui/Button';

export async function SiteFooter() {
  const [{ t }, contact] = await Promise.all([
    getServerI18n(),
    Promise.resolve(getPublicContactConfig()),
  ]);
  const year = new Date().getFullYear();

  return (
    <footer className="bg-ink text-ivory">
      <div className="mx-auto max-w-[1440px] px-4 pt-16 pb-8 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr] lg:gap-12">
          <div className="space-y-4 sm:col-span-2 lg:col-span-1">
            <Link
              href="/"
              className="inline-flex focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-gold"
              aria-label={`${t('common.brandName')} ${t('nav.home')}`}
            >
              <BrandLogo tone="light" size="footer" alt={t('extraLabels.brandLogoAlt')} />
            </Link>
            <p className="max-w-[340px] text-sm leading-relaxed text-white/70">
              {t('footer.blurb')}
            </p>
            <div className="pt-1">
              <Link
                href="/contact"
                className={buttonClasses({ variant: 'primary', size: 'md' })}
              >
                <span>{t('footer.sendEnquiry')}</span>
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </Link>
            </div>
          </div>

          <div>
            <h2 className="font-display text-[15px] font-semibold tracking-normal text-white">
              {t('footer.explore')}
            </h2>
            <nav aria-label={t('extraLabels.footerNavAria')} className="mt-4 flex flex-col items-start gap-2 text-sm text-white/75">
              <Link href="/marketplace" className="editorial-link hover:text-gold">
                {t('nav.marketplace')}
              </Link>
              <Link href="/businesses" className="editorial-link hover:text-gold">
                {t('nav.businessDirectory')}
              </Link>
              <Link href="/dashboard/business" className="editorial-link hover:text-gold">
                {t('footer.registerBusiness')}
              </Link>
              <Link href="/advertising" className="editorial-link hover:text-gold">
                {t('nav.advertise')}
              </Link>
              <Link href="/ask-kigezi" className="editorial-link hover:text-gold">
                {t('nav.askKigeziAi')}
              </Link>
              <Link href="/about" className="editorial-link hover:text-gold">
                {t('nav.about')}
              </Link>
            </nav>
          </div>

          <div>
            <h2 className="font-display text-[15px] font-semibold tracking-normal text-white">
              {t('footer.getInTouch')}
            </h2>
            <div className="mt-4 flex flex-col items-start gap-2.5 text-sm text-white/75">
              <p>
                {contact.isCustomAddress
                  ? contact.address
                  : t('extraLabels.defaultOfficeAddress')}
              </p>
              {contact.phone ? (
                <a href={`tel:${contact.phone}`} className="editorial-link tabular-nums hover:text-gold">
                  {contact.phone}
                </a>
              ) : (
                <Link href="/contact" className="editorial-link hover:text-gold">
                  {t('footer.contactSupportForm')}
                </Link>
              )}
              {contact.email && (
                <a href={`mailto:${contact.email}`} className="editorial-link hover:text-gold break-all">
                  {contact.email}
                </a>
              )}
              <div className="mt-2 flex flex-wrap gap-4 pt-2 text-xs text-white/60">
                <Link href="/privacy" className="editorial-link hover:text-white">
                  {t('footer.privacyPolicy')}
                </Link>
                <Link href="/terms" className="editorial-link hover:text-white">
                  {t('footer.termsOfUse')}
                </Link>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-16 flex flex-col items-start justify-between gap-3 border-t border-white/15 pt-5 text-xs text-white/60 sm:flex-row sm:items-center">
          <p>{t('common.allRightsReserved', { year })}</p>
          <p>{t('footer.footerMeta')}</p>
        </div>
      </div>
    </footer>
  );
}
