import * as React from 'react';
import { cn } from '@/lib/utils/format';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  tone?: 'white' | 'cream' | 'surface' | 'forest';
}

const TONE_CLASSES: Record<NonNullable<CardProps['tone']>, string> = {
  white: 'bg-white border-line text-ink',
  cream: 'bg-cream border-line text-ink',
  surface: 'bg-stone border-transparent text-ink',
  forest: 'bg-forest-deep border-forest text-ivory',
};

export function Card({
  interactive = false,
  tone = 'white',
  className,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        'rounded-none border',
        TONE_CLASSES[tone],
        interactive &&
          'transition-all duration-300 ease-out hover:-translate-y-1 hover:shadow-[var(--shadow-card-hover)]',
        className
      )}
      {...props}
    />
  );
}
