import { cn } from '@/lib/utils/format';

interface BrandLogoProps {
  tone?: 'dark' | 'light';
  className?: string;
}

export function BrandLogo({ tone = 'dark', className }: BrandLogoProps) {
  const isLight = tone === 'light';

  return (
    <span
      className={cn(
        'inline-flex items-center gap-2.5 whitespace-nowrap shrink-0',
        className
      )}
    >
      <span
        aria-hidden="true"
        className={cn(
          'inline-block h-[11px] w-[11px] rounded-full shrink-0',
          isLight ? 'bg-gold' : 'bg-forest'
        )}
      />
      <span
        className={cn(
          'font-display text-[17px] sm:text-[19px] font-bold uppercase tracking-[-0.04em] [word-spacing:0.06em] leading-none',
          isLight ? 'text-ivory' : 'text-ink'
        )}
      >
        Kigezi MarketLink
      </span>
    </span>
  );
}
