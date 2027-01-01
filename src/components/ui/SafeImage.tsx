'use client';

import { useState } from 'react';
import { Sprout } from 'lucide-react';
import { cn } from '@/lib/utils/format';

interface SafeImageProps {
  src: string | null | undefined;
  alt: string;
  className?: string;
  priority?: boolean;
}

export function SafeImage({ src, alt, className, priority = false }: SafeImageProps) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={cn(
          'flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-cream via-cream to-raspberry-soft/60 text-raspberry/60',
          className
        )}
      >
        <Sprout className="h-8 w-8" />
        <span className="mt-2 px-3 text-center text-xs font-medium text-raspberry/70 line-clamp-2">
          {alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={cn('h-full w-full object-cover', className)}
    />
  );
}
