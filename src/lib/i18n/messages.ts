export type SupportedLocale = 'en' | 'nyn';

/**
 * Locale dictionary foundation.
 * Primary active language: English ('en').
 * Prepared structure for future Runyankore-Rukiga ('nyn') translation pass.
 */
export const MESSAGES = {
  en: {
    brandName: 'Kigezi MarketLink',
    tagline: 'Connecting Kigezi Businesses to Customers Through AI.',
    heroHeadline: 'Your Trusted Digital Marketplace in Kigezi.',
    heroDescription:
      'Discover fresh agricultural produce, connect with trusted local suppliers and explore businesses across Kabale and the greater Kigezi region.',
    ctaFindProducts: 'Find Products',
    ctaSellProducts: 'Sell Your Products',
    searchPlaceholder: 'Search Irish potatoes, beans, honey, tomatoes...',
    demoNotice:
      'Demonstration preview catalog. Connect Supabase to load live verified listings and enable accounts.',
  },
  nyn: {
    brandName: 'Kigezi MarketLink',
    tagline: 'Connecting Kigezi Businesses to Customers Through AI.',
    heroHeadline: 'Akatare Kawe K\'omuri Kigezi.',
    heroDescription:
      'Placeholder for future Runyankore-Rukiga translation. Currently defaulting to English.',
    ctaFindProducts: 'Find Products',
    ctaSellProducts: 'Sell Your Products',
    searchPlaceholder: 'Search produce...',
    demoNotice: 'Demonstration preview catalog.',
  },
} as const;

export function getMessages(locale: SupportedLocale = 'en') {
  return MESSAGES[locale] ?? MESSAGES.en;
}
