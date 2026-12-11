import React from 'react';
import { cn } from '../../lib/utils';
import { Loader2 } from 'lucide-react';

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  size?: 'sm' | 'md' | 'lg';
  isLoading?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    { className, variant = 'primary', size = 'md', isLoading = false, leftIcon, rightIcon, children, disabled, ...props },
    ref
  ) => {
    const base =
      'relative inline-flex items-center justify-center gap-2 font-medium whitespace-nowrap select-none ' +
      'rounded-[var(--r-md)] transition-[background-color,border-color,color,box-shadow,transform] duration-150 ease-expo ' +
      'active:translate-y-px disabled:opacity-45 disabled:pointer-events-none';

    const variants = {
      // Accent fill with a top sheen so it reads as a physical key
      primary:
        'bg-primary text-[color:var(--color-background)] shadow-[0_1px_0_rgb(255_255_255/0.28)_inset,0_1px_2px_rgb(0_0_0/0.35)] ' +
        'hover:bg-primary-light',
      secondary:
        'bg-[var(--raised)] text-text-primary border border-[var(--hair-strong)] shadow-e1 hover:border-primary/50',
      danger:
        'bg-danger/12 text-danger border border-danger/35 hover:bg-danger hover:text-white hover:border-danger',
      ghost: 'bg-transparent text-text-secondary hover:bg-[var(--wash)] hover:text-text-primary',
    };

    const sizes = {
      sm: 'h-8 px-3 text-[13px]',
      md: 'h-9 px-4 text-sm',
      lg: 'h-11 px-5 text-[15px]',
    };

    return (
      <button ref={ref} className={cn(base, variants[variant], sizes[size], className)} disabled={disabled || isLoading} {...props}>
        {isLoading ? <Loader2 className="h-4 w-4 animate-spin" /> : leftIcon && <span className="-ml-0.5 flex">{leftIcon}</span>}
        {children}
        {!isLoading && rightIcon && <span className="-mr-0.5 flex">{rightIcon}</span>}
      </button>
    );
  }
);
Button.displayName = 'Button';
