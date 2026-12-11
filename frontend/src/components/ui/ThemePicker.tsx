import React from 'react';
import { Check } from 'lucide-react';
import { useUserConfigStore } from '../../store/userConfigStore';
import { useAppStore } from '../../store/appStore';
import { themes, type ThemeName, applyTheme } from '../../lib/themes';
import { cn } from '../../lib/utils';

/** Each swatch is a miniature of the real shell, painted in that theme's own tokens. */
const MiniShell: React.FC<{ name: ThemeName }> = ({ name }) => {
  const c = themes[name].colors;
  return (
    <div className="flex h-[78px] gap-1 rounded-lg p-1.5" style={{ background: c.background.DEFAULT }} aria-hidden>
      <div className="flex w-4 flex-col gap-1 pt-0.5">
        <span className="h-1.5 w-full rounded-sm" style={{ background: c.primary.DEFAULT }} />
        <span className="h-1.5 w-full rounded-sm" style={{ background: c.border, opacity: 0.8 }} />
        <span className="h-1.5 w-full rounded-sm" style={{ background: c.border, opacity: 0.8 }} />
      </div>
      <div className="flex flex-1 flex-col gap-1 rounded-md p-1.5" style={{ background: c.background.light, border: `1px solid ${c.border}` }}>
        <span className="h-1.5 w-8 rounded-sm" style={{ background: c.text.primary, opacity: 0.85 }} />
        <span className="h-1 w-12 rounded-sm" style={{ background: c.text.muted, opacity: 0.7 }} />
        <div className="mt-auto flex items-center gap-1">
          <span className="h-3 w-6 rounded-[3px]" style={{ background: c.primary.DEFAULT }} />
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.success.DEFAULT }} />
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.warning.DEFAULT }} />
          <span className="h-1.5 w-1.5 rounded-full" style={{ background: c.danger.DEFAULT }} />
        </div>
      </div>
    </div>
  );
};

export const ThemePicker: React.FC = () => {
  const { config, updateConfig } = useUserConfigStore();
  const { addToast } = useAppStore();
  const currentTheme = config.theme;

  const select = (name: ThemeName) => {
    if (name === currentTheme) return;
    applyTheme(name);
    updateConfig({ theme: name });
    addToast({ type: 'success', title: `${themes[name].displayName} applied`, duration: 1800 });
  };

  return (
    <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-4">
      {Object.values(themes).map((theme) => {
        const selected = currentTheme === theme.name;
        return (
          <button
            key={theme.name}
            onClick={() => select(theme.name)}
            aria-pressed={selected}
            title={theme.description}
            className={cn(
              'group relative rounded-[var(--r-lg)] border p-2 text-left transition-[border-color,background-color,transform] duration-200 ease-expo hover:-translate-y-px',
              selected ? 'border-primary bg-primary/[0.07]' : 'border-[var(--hair)] bg-[var(--panel)] hover:border-[var(--hair-strong)]'
            )}
          >
            <MiniShell name={theme.name} />
            <div className="flex items-center justify-between px-1 pb-0.5 pt-2.5">
              <div className="min-w-0">
                <h4 className="truncate text-[13px] font-medium text-text-primary">{theme.displayName}</h4>
                <p className="truncate text-[11px] text-text-muted">{theme.description}</p>
              </div>
              {selected && (
                <span className="ml-2 flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[color:var(--color-background)]">
                  <Check size={12} strokeWidth={3} />
                </span>
              )}
            </div>
          </button>
        );
      })}
    </div>
  );
};
