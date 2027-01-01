import type { NextRequest } from 'next/server';
import {
  LOCALE_COOKIE_NAME,
  isSupportedLocale,
  normalizeLocale,
  type SupportedLocale,
} from '@/i18n/config';
import { translate, type TranslationKey } from '@/i18n/translate';

export function resolveApiLocale(
  request: NextRequest,
  explicitLocale?: unknown
): SupportedLocale {
  if (isSupportedLocale(explicitLocale)) {
    return explicitLocale;
  }
  const cookieLocale = request.cookies.get(LOCALE_COOKIE_NAME)?.value;
  return normalizeLocale(cookieLocale);
}

export function apiTranslate(
  locale: SupportedLocale,
  key: TranslationKey,
  vars?: Record<string, string | number>
): string {
  return translate(locale, key, vars);
}
