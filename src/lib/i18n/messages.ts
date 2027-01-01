import type { SupportedLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/translate';

export type { SupportedLocale };

/**
 * Legacy compatibility layer backed by centralized src/i18n/translations/*.json.
 */
export const MESSAGES = {
  en: {
    brandName: getDictionary('en').common.brandName,
    tagline: getDictionary('en').common.brandTagline,
    heroHeadline: getDictionary('en').hero.headline,
    heroDescription: getDictionary('en').hero.description,
    ctaFindProducts: getDictionary('en').hero.ctaMarketplace,
    ctaSellProducts: getDictionary('en').nav.sellWithUs,
    searchPlaceholder: getDictionary('en').hero.searchPlaceholder,
    demoNotice: getDictionary('en').demoBanner.defaultContext,
  },
  nyn: {
    brandName: getDictionary('nyn').common.brandName,
    tagline: getDictionary('nyn').common.brandTagline,
    heroHeadline: getDictionary('nyn').hero.headline,
    heroDescription: getDictionary('nyn').hero.description,
    ctaFindProducts: getDictionary('nyn').hero.ctaMarketplace,
    ctaSellProducts: getDictionary('nyn').nav.sellWithUs,
    searchPlaceholder: getDictionary('nyn').hero.searchPlaceholder,
    demoNotice: getDictionary('nyn').demoBanner.defaultContext,
  },
} as const;

export function getMessages(locale: SupportedLocale = 'en') {
  return MESSAGES[locale] ?? MESSAGES.en;
}
