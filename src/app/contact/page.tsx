import type { Metadata } from 'next';
import Link from 'next/link';
import { Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { getPublicContactConfig } from '@/lib/supabase/config';
import { buildWhatsAppLink } from '@/lib/utils/format';
import { buttonClasses } from '@/components/ui/Button';
import { Reveal } from '@/components/ui/Reveal';
import { ContactForm } from '@/components/forms/ContactForm';
import { getServerI18n } from '@/i18n/server';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getServerI18n();
  return {
    title: t('meta.contactTitle'),
    description: t('meta.contactDescription'),
  };
}

export default async function ContactPage() {
  const { t } = await getServerI18n();
  const contact = getPublicContactConfig();
  const waLink = buildWhatsAppLink(
    contact.whatsapp,
    t('extraLabels.whatsappGreetingContact')
  );

  const supportTopics = [
    {
      title: t('contact.topic1Title'),
      desc: t('contact.topic1Desc'),
    },
    {
      title: t('contact.topic2Title'),
      desc: t('contact.topic2Desc'),
    },
    {
      title: t('contact.topic3Title'),
      desc: t('contact.topic3Desc'),
    },
  ];

  return (
    <div>
      <section className="border-b border-line bg-cream py-14 lg:py-16">
        <div className="mx-auto max-w-[1440px] px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-raspberry">
              {t('contact.kicker')}
            </p>
            <h1 className="mt-3 font-display text-[clamp(2.25rem,4vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.035em] text-ink">
              {t('contact.heroTitle')}
            </h1>
            <p className="mt-4 text-sm leading-relaxed text-muted sm:text-base">
              {t('contact.heroDesc')}
            </p>
          </div>
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] px-4 py-14 sm:px-6 lg:px-8 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="space-y-8 lg:col-span-5">
            <div className="space-y-6 bg-stone p-7 text-sm">
              <h2 className="font-display text-2xl font-medium tracking-[-0.02em] text-ink">
                {t('contact.directDetailsTitle')}
              </h2>

              <div className="border-t border-line">
                <div className="flex items-start justify-between gap-4 border-b border-line py-4">
                  <span className="flex items-center gap-2 text-muted shrink-0">
                    <MapPin className="h-4 w-4 text-raspberry" aria-hidden="true" />
                    {t('contact.locationLabel')}
                  </span>
                  <span className="text-right font-semibold text-ink">
                    {contact.isCustomAddress
                      ? contact.address
                      : t('extraLabels.defaultOfficeAddress')}
                  </span>
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-line py-4">
                  <span className="flex items-center gap-2 text-muted shrink-0">
                    <Phone className="h-4 w-4 text-raspberry" aria-hidden="true" />
                    {t('contact.phoneLabel')}
                  </span>
                  {contact.phone ? (
                    <a
                      href={`tel:${contact.phone}`}
                      className="editorial-link text-right font-mono font-bold text-raspberry tabular-nums"
                    >
                      {contact.phone}
                    </a>
                  ) : (
                    <span className="text-right text-xs text-muted">
                      {t('contact.useForm')}
                    </span>
                  )}
                </div>

                <div className="flex items-start justify-between gap-4 border-b border-line py-4">
                  <span className="flex items-center gap-2 text-muted shrink-0">
                    <Mail className="h-4 w-4 text-raspberry" aria-hidden="true" />
                    {t('contact.emailLabel')}
                  </span>
                  {contact.email ? (
                    <a
                      href={`mailto:${contact.email}`}
                      className="editorial-link text-right font-semibold text-raspberry break-all"
                    >
                      {contact.email}
                    </a>
                  ) : (
                    <span className="text-right text-xs text-muted">
                      {t('contact.useForm')}
                    </span>
                  )}
                </div>
              </div>

              {waLink && (
                <a
                  href={waLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className={buttonClasses({ variant: 'primary', size: 'md', className: 'w-full' })}
                >
                  <MessageCircle className="h-4 w-4" aria-hidden="true" />
                  {t('contact.chatWhatsApp')}
                </a>
              )}
            </div>

            <div className="border-t border-line pt-6">
              <h3 className="font-display text-base font-semibold text-ink">
                {t('contact.topicsTitle')}
              </h3>
              <dl className="mt-3 divide-y divide-line text-sm">
                {supportTopics.map((topic) => (
                  <div key={topic.title} className="py-3">
                    <dt className="font-semibold text-ink">{topic.title}</dt>
                    <dd className="mt-0.5 text-xs text-muted">{topic.desc}</dd>
                  </div>
                ))}
              </dl>
              <Link
                href="/about"
                className="editorial-link mt-3 text-xs font-semibold text-raspberry"
              >
                {t('contact.learnMore')}
              </Link>
            </div>
          </Reveal>

          <Reveal delay={0.06} className="lg:col-span-7">
            <ContactForm />
          </Reveal>
        </div>
      </div>
    </div>
  );
}
