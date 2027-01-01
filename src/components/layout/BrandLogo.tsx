import Image from 'next/image';
import { cn } from '@/lib/utils/format';

export type BrandLogoSize = 'header' | 'mobile' | 'footer' | 'auth' | 'dashboard';

interface BrandLogoProps {
  tone?: 'dark' | 'light';
  size?: BrandLogoSize;
  priority?: boolean;
  alt?: string;
  className?: string;
}

const SIZE_CLASSES: Record<BrandLogoSize, string> = {
  header: 'h-[58px] w-[58px] md:h-[70px] md:w-[70px]',
  mobile: 'h-[52px] w-[52px]',
  footer: 'h-[116px] w-[116px] sm:h-[128px] sm:w-[128px]',
  auth: 'h-[128px] w-[128px] sm:h-[144px] sm:w-[144px]',
  dashboard: 'h-[76px] w-[76px]',
};

const PIXEL_DIMENSIONS: Record<BrandLogoSize, number> = {
  header: 70,
  mobile: 52,
  footer: 128,
  auth: 144,
  dashboard: 76,
};

export function BrandLogo({
  tone = 'dark',
  size = 'header',
  priority = false,
  alt = 'Kigezi MarketLink — Local Markets, Smarter Futures',
  className,
}: BrandLogoProps) {
  const isLight = tone === 'light';
  const dim = PIXEL_DIMENSIONS[size];

  return (
    <span
      className={cn(
        'inline-flex items-center justify-center shrink-0',
        isLight && 'bg-ivory p-2.5 sm:p-3',
        className
      )}
    >
      <Image
        src="/images/kigezi-marketlink-logo.png"
        alt={alt}
        width={dim}
        height={dim}
        priority={priority}
        className={cn('object-contain select-none', SIZE_CLASSES[size])}
      />
    </span>
  );
}
