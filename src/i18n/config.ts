export type SupportedLocale = 'en' | 'nyn';

export const DEFAULT_LOCALE: SupportedLocale = 'en';
export const SUPPORTED_LOCALES: readonly SupportedLocale[] = ['en', 'nyn'] as const;

export const LOCALE_COOKIE_NAME = 'kigezi_locale';
export const LOCALE_STORAGE_KEY = 'kigezi_locale';

export interface LocaleOption {
  code: SupportedLocale;
  label: string;
  shortLabel: string;
  regionNote: string;
}

export const LOCALE_OPTIONS: readonly LocaleOption[] = [
  {
    code: 'en',
    label: 'English',
    shortLabel: 'EN',
    regionNote: 'Default language',
  },
  {
    code: 'nyn',
    label: 'Runyankore-Rukiga',
    shortLabel: 'NYN',
    regionNote: 'Kigezi regional language',
  },
] as const;

export function isSupportedLocale(value: unknown): value is SupportedLocale {
  return value === 'en' || value === 'nyn';
}

export function normalizeLocale(value: unknown): SupportedLocale {
  return isSupportedLocale(value) ? value : DEFAULT_LOCALE;
}
