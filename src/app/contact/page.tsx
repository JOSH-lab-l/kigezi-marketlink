import type { Metadata } from 'next';
import { MessageCircle, Mail, MapPin, Phone } from 'lucide-react';
import { getPublicContactConfig } from '@/lib/supabase/config';
import { buildWhatsAppLink } from '@/lib/utils/format';
import { ContactForm } from '@/components/forms/ContactForm';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Contact Support',
  description:
    'Contact Kigezi MarketLink in Kabale District, Uganda for seller onboarding, advertising, or platform support.',
};

export default function ContactPage() {
  const contact = getPublicContactConfig();
  const waLink = buildWhatsAppLink(
    contact.whatsapp,
    'Hello Kigezi MarketLink, I have an enquiry.'
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="max-w-2xl">
        <h1 className="font-display text-3xl font-bold tracking-tight text-ink sm:text-4xl">
          Contact Kigezi MarketLink
        </h1>
        <p className="mt-2 text-sm text-muted sm:text-base">
          Reach our Kabale team for seller registration help, directory verification, or advertising campaigns.
        </p>
      </div>

      <div className="mt-10 grid gap-8 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-5">
          <div className="space-y-4 rounded-xl border border-line bg-cream/45 p-6 text-sm">
            <div className="flex items-start gap-3">
              <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="font-semibold text-ink">Location</p>
                <p className="text-muted">{contact.address}</p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="font-semibold text-ink">Phone</p>
                {contact.phone ? (
                  <a href={`tel:${contact.phone}`} className="text-forest hover:underline tabular-nums">
                    {contact.phone}
                  </a>
                ) : (
                  <p className="text-muted">Set NEXT_PUBLIC_CONTACT_PHONE to display verified phone</p>
                )}
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="mt-0.5 h-4 w-4 shrink-0 text-forest" />
              <div>
                <p className="font-semibold text-ink">Email</p>
                {contact.email ? (
                  <a href={`mailto:${contact.email}`} className="text-forest hover:underline">
                    {contact.email}
                  </a>
                ) : (
                  <p className="text-muted">Set NEXT_PUBLIC_CONTACT_EMAIL to display verified email</p>
                )}
              </div>
            </div>

            {waLink && (
              <a
                href={waLink}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-forest px-4 text-sm font-semibold text-white hover:bg-forest-deep"
              >
                <MessageCircle className="h-4 w-4" />
                Chat on WhatsApp
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-7">
          <ContactForm />
        </div>
      </div>
    </div>
  );
}
