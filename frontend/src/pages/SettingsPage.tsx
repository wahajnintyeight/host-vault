import React, { useState } from 'react';
import { Palette, Settings as SettingsIcon, Shield, Bell, Database, User } from 'lucide-react';
import { EmptyState } from '../components/ui/EmptyState';
import { ThemePicker } from '../components/ui/ThemePicker';
import { cn } from '../lib/utils';

type SettingsSection = 'appearance' | 'general' | 'security' | 'notifications' | 'data' | 'account';

interface Section {
  id: SettingsSection;
  label: string;
  icon: React.ReactNode;
  description: string;
}

const sections: Section[] = [
  {
    id: 'appearance',
    label: 'Appearance',
    icon: <Palette size={18} />,
    description: 'Customize themes and visual preferences',
  },
  {
    id: 'general',
    label: 'General',
    icon: <SettingsIcon size={18} />,
    description: 'General application settings',
  },
  {
    id: 'security',
    label: 'Security',
    icon: <Shield size={18} />,
    description: 'Security and privacy settings',
  },
  {
    id: 'notifications',
    label: 'Notifications',
    icon: <Bell size={18} />,
    description: 'Notification preferences',
  },
  {
    id: 'data',
    label: 'Data',
    icon: <Database size={18} />,
    description: 'Backup and data management',
  },
  {
    id: 'account',
    label: 'Account',
    icon: <User size={18} />,
    description: 'Account settings and profile',
  },
];

export const SettingsPage: React.FC = () => {
  const [activeSection, setActiveSection] = useState<SettingsSection>('appearance');
  const current = sections.find((s) => s.id === activeSection)!;

  return (
    <div className="flex w-full flex-col gap-8 lg:flex-row">
      <aside className="w-full flex-shrink-0 lg:sticky lg:top-0 lg:w-60 lg:self-start">
        <h1 className="text-[26px] font-semibold leading-tight tracking-[-0.022em] text-text-primary">Settings</h1>
        <nav className="mt-5 flex gap-1 overflow-x-auto lg:flex-col" aria-label="Settings sections">
          {sections.map((section) => {
            const isActive = activeSection === section.id;
            return (
              <button
                key={section.id}
                onClick={() => setActiveSection(section.id)}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'flex h-9 flex-shrink-0 items-center gap-3 rounded-[var(--r-md)] border px-3 text-left text-[13.5px] font-medium transition-colors duration-150',
                  isActive
                    ? 'border-[var(--hair)] bg-[var(--panel)] text-text-primary shadow-e1'
                    : 'border-transparent text-text-secondary hover:bg-[var(--wash)] hover:text-text-primary'
                )}
              >
                <span className={cn('flex-shrink-0', isActive ? 'text-primary' : 'text-text-muted')}>{section.icon}</span>
                {section.label}
              </button>
            );
          })}
        </nav>
      </aside>

      <section className="min-w-0 flex-1 space-y-6" key={activeSection}>
        <div className="animate-fade-in-up">
          <h2 className="text-xl font-semibold tracking-[-0.018em] text-text-primary">{current.label}</h2>
          <p className="mt-1 text-sm text-text-muted">{current.description}</p>
        </div>
        <div className="animate-fade-in-up">
          {activeSection === 'appearance' ? (
            <ThemePicker />
          ) : (
            <EmptyState
              icon={current.icon}
              title={`${current.label} settings are on the way`}
              description="This section isn't built yet. Appearance is fully available now."
            />
          )}
        </div>
      </section>
    </div>
  );
};
