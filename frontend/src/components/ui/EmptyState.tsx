import React from 'react';

interface EmptyStateProps {
  icon: React.ReactNode;
  title: string;
  description?: React.ReactNode;
  action?: React.ReactNode;
  compact?: boolean;
}

/** Empty states teach the next move instead of saying "nothing here". */
export const EmptyState: React.FC<EmptyStateProps> = ({ icon, title, description, action, compact }) => (
  <div
    className={`flex flex-col items-center justify-center rounded-[var(--r-lg)] border border-dashed border-[var(--hair-strong)] text-center ${
      compact ? 'px-6 py-8' : 'px-8 py-16'
    }`}
  >
    <div className="mb-4 flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--hair-strong)] bg-[var(--raised)] text-text-secondary shadow-e1">
      {icon}
    </div>
    <h3 className="text-[15px] font-medium text-text-primary">{title}</h3>
    {description && <p className="mt-1 max-w-[42ch] text-[13px] leading-relaxed text-text-muted">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);
