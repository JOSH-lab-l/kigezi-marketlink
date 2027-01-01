import * as React from 'react';
import { cn } from '@/lib/utils/format';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = 'text', ...props }, ref) => (
    <input
      ref={ref}
      type={type}
      className={cn(
        'flex h-11 w-full rounded-none border border-line-strong bg-ivory px-3.5 text-sm text-ink placeholder:text-muted/80 transition-colors duration-150 focus:border-raspberry focus:bg-white focus:outline-none focus:ring-2 focus:ring-raspberry/15 disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    />
  )
);

Input.displayName = 'Input';

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {}

export const Select = React.forwardRef<HTMLSelectElement, SelectProps>(
  ({ className, children, ...props }, ref) => (
    <select
      ref={ref}
      className={cn(
        'flex h-11 w-full rounded-none border border-line-strong bg-ivory px-3.5 text-sm text-ink transition-colors duration-150 focus:border-raspberry focus:bg-white focus:outline-none focus:ring-2 focus:ring-raspberry/15 disabled:cursor-not-allowed disabled:opacity-60',
        className
      )}
      {...props}
    >
      {children}
    </select>
  )
);

Select.displayName = 'Select';
