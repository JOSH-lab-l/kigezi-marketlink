'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { LOCALE_OPTIONS, type SupportedLocale } from '@/i18n/config';
import { useLanguage } from '@/i18n/useLanguage';
import { cn } from '@/lib/utils/format';

interface LanguageSelectorProps {
  variant?: 'header' | 'mobile';
  className?: string;
}

export function LanguageSelector({
  variant = 'header',
  className,
}: LanguageSelectorProps) {
  const { locale, setLocale, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);

  const activeOption =
    LOCALE_OPTIONS.find((opt) => opt.code === locale) ?? LOCALE_OPTIONS[0];

  useEffect(() => {
    if (!open) return;
    function onPointerDown(e: MouseEvent) {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    }
    function onKeyDown(e: KeyboardEvent) {
      if (e.key === 'Escape') {
        setOpen(false);
      }
    }
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  function selectLocale(next: SupportedLocale) {
    setLocale(next);
    setOpen(false);
  }

  return (
    <div ref={rootRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`${t('language.switchLanguage')}: ${activeOption.label}`}
        className={cn(
          'inline-flex items-center justify-between gap-2 border border-line-strong bg-white text-ink transition-colors hover:border-raspberry focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-raspberry cursor-pointer',
          variant === 'header'
            ? 'h-11 px-3 text-[12.5px] font-bold'
            : 'h-11 w-full px-3.5 text-sm font-bold'
        )}
      >
        <span className="inline-flex items-center gap-1.5 min-w-0">
          <Globe className="h-3.5 w-3.5 shrink-0 text-raspberry" aria-hidden="true" />
          <span className="truncate">
            {variant === 'header' ? (
              <>
                <span className="hidden xl:inline">{activeOption.label}</span>
                <span className="xl:hidden">{activeOption.shortLabel}</span>
              </>
            ) : (
              `${t('language.label')}: ${activeOption.label}`
            )}
          </span>
        </span>
        <ChevronDown
          className={cn(
            'h-3.5 w-3.5 shrink-0 text-muted transition-transform duration-150',
            open && 'rotate-180 text-raspberry'
          )}
          aria-hidden="true"
        />
      </button>

      {open && (
        <ul
          role="listbox"
          aria-label={t('language.switchLanguage')}
          className={cn(
            'absolute z-50 mt-1.5 min-w-[220px] border border-line-strong bg-white py-1 shadow-[var(--shadow-card-hover)]',
            variant === 'header' ? 'right-0' : 'left-0 right-0'
          )}
        >
          {LOCALE_OPTIONS.map((option) => {
            const selected = option.code === locale;
            return (
              <li key={option.code} role="option" aria-selected={selected}>
                <button
                  type="button"
                  onClick={() => selectLocale(option.code)}
                  className={cn(
                    'flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left text-sm transition-colors cursor-pointer',
                    selected
                      ? 'bg-raspberry-soft text-raspberry font-bold border-l-2 border-raspberry'
                      : 'text-ink hover:bg-cream'
                  )}
                >
                  <span className="min-w-0">
                    <span className="block leading-tight">{option.label}</span>
                    <span
                      className={cn(
                        'mt-0.5 block text-[11px]',
                        selected ? 'text-raspberry/80 font-medium' : 'text-muted'
                      )}
                    >
                      {option.code === 'en'
                        ? t('extraLabels.enRegionNote')
                        : t('extraLabels.nynRegionNote')}
                    </span>
                  </span>
                  {selected && (
                    <Check className="h-4 w-4 shrink-0 text-raspberry" aria-hidden="true" />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
