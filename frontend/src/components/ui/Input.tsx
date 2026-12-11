import React from 'react';
import { cn } from '../../lib/utils';
import { Eye, EyeOff } from 'lucide-react';

export interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  helperText?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, label, error, helperText, leftIcon, rightIcon, type = 'text', ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === 'password';
    const inputType = isPassword && showPassword ? 'text' : type;

    return (
      <div className="w-full">
        {label && <label className="mb-1.5 block text-[13px] font-medium text-text-secondary">{label}</label>}
        <div className="relative">
          {leftIcon && <div className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted">{leftIcon}</div>}
          <input
            ref={ref}
            type={inputType}
            className={cn(
              'h-10 w-full rounded-[var(--r-md)] border bg-[var(--color-background)] px-3 text-sm text-text-primary',
              'placeholder:text-text-muted shadow-[0_1px_2px_rgb(0_0_0/0.25)_inset]',
              'transition-[border-color,box-shadow] duration-150 ease-expo',
              'hover:border-[var(--hair-strong)]',
              'focus:border-primary focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_22%,transparent)]',
              'disabled:cursor-not-allowed disabled:opacity-50',
              error ? 'border-danger focus:border-danger' : 'border-border',
              leftIcon && 'pl-10',
              (rightIcon || isPassword) && 'pr-10',
              className
            )}
            {...props}
          />
          {isPassword ? (
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1 text-text-muted hover:text-text-primary"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
            </button>
          ) : (
            rightIcon && <div className="absolute right-3 top-1/2 -translate-y-1/2 text-text-muted">{rightIcon}</div>
          )}
        </div>
        {error && <p className="mt-1.5 text-[13px] text-danger">{error}</p>}
        {helperText && !error && <p className="mt-1.5 text-[13px] text-text-muted">{helperText}</p>}
      </div>
    );
  }
);
Input.displayName = 'Input';
