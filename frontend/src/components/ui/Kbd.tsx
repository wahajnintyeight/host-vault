import React from 'react';
import { cn } from '../../lib/utils';

export const Kbd: React.FC<{ children: React.ReactNode; className?: string }> = ({ children, className }) => (
  <kbd className={cn('kbd', className)}>{children}</kbd>
);
