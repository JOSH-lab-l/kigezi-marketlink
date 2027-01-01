import Image from 'next/image';
import { cn } from '@/lib/utils/format';

export type KigeziAiAvatarSize = 'message' | 'header' | 'welcome';

interface KigeziAiAvatarProps {
  size?: KigeziAiAvatarSize;
  priority?: boolean;
  className?: string;
}

const CONTAINER_CLASSES: Record<KigeziAiAvatarSize, string> = {
  message: 'h-9 w-9 sm:h-10 sm:w-10 p-1 border border-line-strong shadow-2xs',
  header: 'h-10 w-10 sm:h-11 sm:w-11 p-1 border border-white/25 shadow-xs',
  welcome: 'h-32 w-32 sm:h-40 sm:w-40 p-3 border-2 border-line shadow-sm ring-4 ring-raspberry/10',
};

const IMAGE_PX: Record<KigeziAiAvatarSize, number> = {
  message: 40,
  header: 44,
  welcome: 160,
};

export function KigeziAiAvatar({
  size = 'message',
  priority = false,
  className,
}: KigeziAiAvatarProps) {
  const px = IMAGE_PX[size];

  return (
    <span
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-white',
        CONTAINER_CLASSES[size],
        className
      )}
    >
      <Image
        src="/images/kigezi-marketlink-logo.png"
        alt="Kigezi MarketLink AI Assistant"
        width={px}
        height={px}
        priority={priority}
        className="h-full w-full object-contain select-none"
      />
    </span>
  );
}
