import React from 'react';
import { cn } from '../../lib/utils';

export interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  header?: React.ReactNode;
  footer?: React.ReactNode;
  padding?: 'none' | 'sm' | 'md' | 'lg';
}

export const Card = React.forwardRef<HTMLDivElement, CardProps>(
  ({ className, header, footer, padding = 'md', children, ...props }, ref) => {
    const pad = { none: '', sm: 'p-3', md: 'p-4', lg: 'p-6' }[padding];
    return (
      <div ref={ref} className={cn('panel', className)} {...props}>
        {header && <div className={cn(pad, 'hairline-b')}>{header}</div>}
        <div className={pad}>{children}</div>
        {footer && <div className={cn(pad, 'hairline-t')}>{footer}</div>}
      </div>
    );
  }
);
Card.displayName = 'Card';
