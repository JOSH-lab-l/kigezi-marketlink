import * as React from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils/format';

export type ButtonVariant = 'primary' | 'secondary' | 'gold' | 'outline' | 'ghost' | 'inverse';
export type ButtonSize = 'sm' | 'md' | 'lg';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary:
    'bg-raspberry text-white hover:bg-raspberry-deep active:bg-raspberry-deep',
  secondary:
    'bg-stone text-ink hover:bg-cream-deep border border-line',
  gold:
    'bg-gold text-ink hover:bg-gold-deep active:bg-gold-deep',
  outline:
    'border border-ink/25 bg-transparent text-ink hover:border-raspberry hover:bg-raspberry hover:text-white',
  ghost:
    'text-ink hover:bg-stone hover:text-raspberry',
  inverse:
    'border border-white/50 bg-transparent text-white hover:bg-white hover:text-ink',
};

const SIZE_CLASSES: Record<ButtonSize, string> = {
  sm: 'h-[42px] px-4 text-[13px] gap-2 rounded-none',
  md: 'h-12 px-6 text-sm gap-3 rounded-none',
  lg: 'h-[52px] px-7 text-sm gap-4 rounded-none',
};

export function buttonClasses({
  variant = 'primary',
  size = 'md',
  className,
}: {
  variant?: ButtonVariant;
  size?: ButtonSize;
  className?: string;
} = {}) {
  return cn(
    'inline-flex items-center justify-center font-bold tracking-[-0.005em] whitespace-nowrap shrink-0 transition-[background-color,color,border-color,transform] duration-200 ease-out hover:-translate-y-[2px] cursor-pointer disabled:pointer-events-none disabled:opacity-55 disabled:transform-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-raspberry',
    VARIANT_CLASSES[variant],
    SIZE_CLASSES[size],
    className
  );
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  loading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = 'primary', size = 'md', loading = false, disabled, children, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={buttonClasses({ variant, size, className })}
        {...props}
      >
        {loading && <Loader2 className="h-4 w-4 animate-spin shrink-0" aria-hidden="true" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
