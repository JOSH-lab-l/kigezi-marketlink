'use client';

import { useContext } from 'react';
import { LanguageContext } from '@/i18n/LanguageProvider';

export function useLanguage() {
  const ctx = useContext(LanguageContext);
  return {
    ...ctx,
    isRunyankoreRukiga: ctx.locale === 'nyn',
  };
}
