import en from '@/i18n/translations/en.json';
import nyn from '@/i18n/translations/nyn.json';
import type { SupportedLocale } from '@/i18n/config';
import type { BusinessCategory, OrderStatus } from '@/types/database';

type NestedDotPaths<T, Prefix extends string = ''> = T extends string
  ? Prefix
  : {
      [K in keyof T & string]: NestedDotPaths<
        T[K],
        Prefix extends '' ? K : `${Prefix}.${K}`
      >;
    }[keyof T & string];

export type TranslationDictionary = typeof en;
export type TranslationKey = NestedDotPaths<TranslationDictionary>;
export type TranslateFn = (
  key: TranslationKey,
  vars?: Record<string, string | number>
) => string;

const DICTIONARIES: Record<SupportedLocale, TranslationDictionary> = {
  en,
  nyn: nyn as TranslationDictionary,
};

function readPath(obj: unknown, key: string): string | undefined {
  const parts = key.split('.');
  let current: unknown = obj;
  for (const part of parts) {
    if (!current || typeof current !== 'object' || !(part in current)) {
      return undefined;
    }
    current = (current as Record<string, unknown>)[part];
  }
  return typeof current === 'string' && current.trim().length > 0 ? current : undefined;
}

function interpolate(
  template: string,
  vars?: Record<string, string | number>
): string {
  if (!vars) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, token: string) => {
    const val = vars[token];
    return val !== undefined ? String(val) : `{${token}}`;
  });
}

export function getDictionary(locale: SupportedLocale = 'en'): TranslationDictionary {
  return DICTIONARIES[locale] ?? DICTIONARIES.en;
}

export function translate(
  locale: SupportedLocale,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  const primary = readPath(DICTIONARIES[locale], key);
  const fallback = primary ?? readPath(DICTIONARIES.en, key) ?? key;
  return interpolate(fallback, vars);
}

export function createTranslator(locale: SupportedLocale): TranslateFn {
  return (key, vars) => translate(locale, key, vars);
}

export function getBusinessCategoryLabel(
  locale: SupportedLocale,
  category: BusinessCategory
): string {
  const dict = DICTIONARIES[locale]?.businessCategories?.[category];
  return dict || DICTIONARIES.en.businessCategories[category] || category;
}

export function getOrderStatusLabel(
  locale: SupportedLocale,
  status: OrderStatus
): string {
  const dict = DICTIONARIES[locale]?.orderStatuses?.[status];
  return dict || DICTIONARIES.en.orderStatuses[status] || status;
}

export function getAccountRoleLabel(
  locale: SupportedLocale,
  role: string
): string {
  const key = role as keyof TranslationDictionary['accountRoles'];
  return (
    DICTIONARIES[locale]?.accountRoles?.[key] ||
    DICTIONARIES.en.accountRoles[key] ||
    role.replace(/_/g, ' ')
  );
}

const PRODUCT_CATEGORY_NYN: Record<string, string> = {
  'irish-potatoes': 'Ebirayi',
  'climbing-beans': 'Ebishimbo',
  beans: 'Ebishimbo',
  maize: 'Ebicoori',
  wheat: 'Engano',
  tomatoes: 'Enyanya',
  cabbages: 'Emboga',
  avocados: 'Obuvakedo',
  matooke: 'Ebitookye',
  bananas: 'Ebitookye',
  honey: 'Obwoki',
  'raw-honey': 'Obwoki',
  coffee: 'Emwanyi',
  milk: 'Amata',
  dairy: 'Amata',
  vegetables: 'Enkwanzi',
  fruits: 'Ebijuma',
  grains: 'Emere y’Eminyafu',
  'farm-inputs': 'Eby’Obuhingi',
  'other-produce': 'Ebindi Ebihingwa',
};

export function getProductCategoryDisplayName(
  locale: SupportedLocale,
  name: string,
  slug?: string
): string {
  if (locale !== 'nyn') return name;
  if (slug && PRODUCT_CATEGORY_NYN[slug]) {
    return `${PRODUCT_CATEGORY_NYN[slug]} (${name})`;
  }
  const normalizedSlug = name.toLowerCase().trim().replace(/\s+/g, '-');
  if (PRODUCT_CATEGORY_NYN[normalizedSlug]) {
    return `${PRODUCT_CATEGORY_NYN[normalizedSlug]} (${name})`;
  }
  return name;
}

export function getDistrictLabel(
  locale: SupportedLocale,
  district: string
): string {
  const dict = DICTIONARIES[locale]?.districts as Record<string, string> | undefined;
  const fallback = DICTIONARIES.en.districts as Record<string, string> | undefined;
  return dict?.[district] || fallback?.[district] || district;
}

export function getAdPackageLocalized(
  locale: SupportedLocale,
  pkg: {
    code?: string;
    name: string;
    description: string;
    benefits: string[];
  }
): {
  name: string;
  description: string;
  benefits: string[];
} {
  const rawCode = (pkg.code || pkg.name).toLowerCase().trim();
  const key =
    rawCode === 'basic' || rawCode === 'standard' || rawCode === 'premium'
      ? rawCode
      : null;

  if (!key) {
    return {
      name: pkg.name,
      description: pkg.description,
      benefits: pkg.benefits,
    };
  }

  const name = translate(locale, `adPackages.${key}.name` as TranslationKey);
  const description = translate(
    locale,
    `adPackages.${key}.description` as TranslationKey
  );

  if (key === 'basic') {
    return {
      name,
      description,
      benefits: [
        translate(locale, 'adPackages.basic.benefit1'),
        translate(locale, 'adPackages.basic.benefit2'),
        translate(locale, 'adPackages.basic.benefit3'),
      ],
    };
  }

  return {
    name,
    description,
    benefits: [
      translate(locale, `adPackages.${key}.benefit1` as TranslationKey),
      translate(locale, `adPackages.${key}.benefit2` as TranslationKey),
      translate(locale, `adPackages.${key}.benefit3` as TranslationKey),
      translate(locale, `adPackages.${key}.benefit4` as TranslationKey),
    ],
  };
}

export function localizeAuthError(
  locale: SupportedLocale,
  rawMessage: string | null | undefined
): string {
  if (!rawMessage) return translate(locale, 'authErrors.genericAuthError');
  const msg = rawMessage.toLowerCase();
  if (
    msg.includes('invalid login credentials') ||
    msg.includes('invalid credentials') ||
    msg.includes('invalid email or password')
  ) {
    return translate(locale, 'authErrors.invalidCredentials');
  }
  if (msg.includes('email not confirmed')) {
    return translate(locale, 'authErrors.emailNotConfirmed');
  }
  if (
    msg.includes('already registered') ||
    msg.includes('already exists') ||
    msg.includes('user_already_exists')
  ) {
    return translate(locale, 'authErrors.userAlreadyRegistered');
  }
  if (
    msg.includes('rate limit') ||
    msg.includes('too many requests') ||
    msg.includes('over_email_send_rate_limit')
  ) {
    return translate(locale, 'authErrors.rateLimited');
  }
  if (msg.includes('password') && (msg.includes('short') || msg.includes('least') || msg.includes('weak'))) {
    return translate(locale, 'authErrors.weakPassword');
  }
  return locale === 'en' ? rawMessage : translate(locale, 'authErrors.genericAuthError');
}

export function getStatusLabel(
  locale: SupportedLocale,
  status: string
): string {
  const key = status as keyof TranslationDictionary['statuses'];
  return (
    DICTIONARIES[locale]?.statuses?.[key] ||
    DICTIONARIES.en.statuses[key] ||
    status.replace(/_/g, ' ')
  );
}
