import { cookies } from 'next/headers';
import { LOCALE_COOKIE_NAME, normalizeLocale, type SupportedLocale } from '@/i18n/config';
import { createTranslator, type TranslateFn } from '@/i18n/translate';

export async function getServerLocale(): Promise<SupportedLocale> {
  try {
    const cookieStore = await cookies();
    const raw = cookieStore.get(LOCALE_COOKIE_NAME)?.value;
    return normalizeLocale(raw);
  } catch {
    return 'en';
  }
}

export async function getServerI18n(): Promise<{
  locale: SupportedLocale;
  t: TranslateFn;
}> {
  const locale = await getServerLocale();
  return {
    locale,
    t: createTranslator(locale),
  };
}
