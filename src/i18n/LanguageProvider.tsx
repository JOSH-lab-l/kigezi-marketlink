'use client';

import {
  createContext,
  useCallback,
  useEffect,
  useMemo,
  useState,
  useTransition,
} from 'react';
import { useRouter } from 'next/navigation';
import {
  DEFAULT_LOCALE,
  isSupportedLocale,
  LOCALE_COOKIE_NAME,
  LOCALE_STORAGE_KEY,
  normalizeLocale,
  type SupportedLocale,
} from '@/i18n/config';
import { createTranslator, type TranslateFn } from '@/i18n/translate';

export interface LanguageContextValue {
  locale: SupportedLocale;
  setLocale: (next: SupportedLocale) => void;
  t: TranslateFn;
  isSwitching: boolean;
}

export const LanguageContext = createContext<LanguageContextValue>({
  locale: DEFAULT_LOCALE,
  setLocale: () => undefined,
  t: createTranslator(DEFAULT_LOCALE),
  isSwitching: false,
});

function persistLocaleToBrowser(locale: SupportedLocale) {
  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // Ignore storage quota or private browsing errors
  }

  try {
    document.cookie = `${LOCALE_COOKIE_NAME}=${locale}; path=/; max-age=31536000; SameSite=Lax`;
  } catch {
    // Ignore cookie errors
  }

  try {
    document.documentElement.lang = locale;
  } catch {
    // Ignore DOM errors
  }
}

export function LanguageProvider({
  initialLocale = DEFAULT_LOCALE,
  children,
}: {
  initialLocale?: SupportedLocale;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [locale, setLocaleState] = useState<SupportedLocale>(
    normalizeLocale(initialLocale)
  );
  const [isPending, startTransition] = useTransition();

  // Sync cookie/localStorage on initial mount so returning visitors stay consistent
  useEffect(() => {
    try {
      const stored = window.localStorage.getItem(LOCALE_STORAGE_KEY);
      if (isSupportedLocale(stored) && stored !== locale) {
        setLocaleState(stored);
        persistLocaleToBrowser(stored);
        startTransition(() => {
          router.refresh();
        });
        return;
      }
      persistLocaleToBrowser(locale);
    } catch {
      // Ignore storage access restrictions
    }
    // Only synchronize once on mount
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const setLocale = useCallback(
    (next: SupportedLocale) => {
      const safeNext = normalizeLocale(next);
      setLocaleState(safeNext);
      persistLocaleToBrowser(safeNext);
      startTransition(() => {
        router.refresh();
      });
    },
    [router]
  );

  const value = useMemo<LanguageContextValue>(
    () => ({
      locale,
      setLocale,
      t: createTranslator(locale),
      isSwitching: isPending,
    }),
    [locale, setLocale, isPending]
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}
