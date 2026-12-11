import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, Server, Code, Settings2, TerminalSquare, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { cn } from '../../lib/utils';
import { ROUTES } from '../../lib/constants';
import { useUserConfigStore } from '../../store/userConfigStore';
import { useAuthStore } from '../../store/authStore';
import { useTerminalStore } from '../../store/terminalStore';

interface NavItem { label: string; path: string; icon: React.ReactNode; }

const navItems: NavItem[] = [
  { label: 'Dashboard', path: ROUTES.DASHBOARD, icon: <Home size={18} /> },
  { label: 'Connections', path: ROUTES.CONNECTIONS, icon: <Server size={18} /> },
  { label: 'Terminal', path: ROUTES.TERMINAL, icon: <TerminalSquare size={18} /> },
  { label: 'Commands', path: ROUTES.COMMANDS, icon: <Code size={18} /> },
];

const ITEM_H = 40;
const GAP = 4;

/** Authored brand mark: a vault dial with a keyhole slot. */
export const BrandMark: React.FC<{ size?: number }> = ({ size = 26 }) => (
  <svg width={size} height={size} viewBox="0 0 32 32" fill="none" aria-hidden>
    <rect x="1.5" y="1.5" width="29" height="29" rx="9" fill="var(--raised)" stroke="var(--hair-strong)" />
    <circle cx="16" cy="16" r="8.2" stroke="var(--color-primary)" strokeWidth="1.6" />
    <circle cx="16" cy="14.4" r="2.1" fill="var(--color-primary)" />
    <path d="M16 15.8v4.6" stroke="var(--color-primary)" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
);

export const Sidebar: React.FC = () => {
  const { config, updateConfig } = useUserConfigStore();
  const { user, isGuestMode } = useAuthStore();
  const tabCount = useTerminalStore((s) => s.tabs.length);
  const location = useLocation();
  const collapsed = config.sidebarCollapsed;

  if (!config.sidebarOpen) return null;

  const activeIndex = navItems.findIndex((n) => location.pathname.startsWith(n.path));
  const settingsActive = location.pathname.startsWith(ROUTES.SETTINGS);

  const linkClass = (isActive: boolean) =>
    cn(
      'group/nav relative z-10 flex items-center gap-3 rounded-[var(--r-md)] px-3 text-[13.5px] font-medium',
      'transition-colors duration-150',
      isActive ? 'text-text-primary' : 'text-text-secondary hover:text-text-primary hover:bg-[var(--wash)]',
      collapsed && 'justify-center px-0'
    );

  const label = (text: string) =>
    collapsed ? (
      <span
        className="pointer-events-none absolute left-full z-50 ml-3 whitespace-nowrap rounded-md border border-[var(--hair-strong)] bg-[var(--raised)] px-2 py-1 text-xs text-text-primary opacity-0 shadow-e2 transition-opacity duration-150 group-hover/nav:opacity-100"
      >
        {text}
      </span>
    ) : (
      <span className="truncate">{text}</span>
    );

  return (
    <aside
      className={cn('relative flex h-full flex-shrink-0 flex-col transition-[width] duration-300 ease-expo', collapsed ? 'w-[68px]' : 'w-[216px]')}
      style={{ '--wails-draggable': 'no-drag' } as React.CSSProperties}
    >
      {/* Brand row, aligned to the titlebar */}
      <div className={cn('flex h-12 flex-shrink-0 items-center gap-2.5 px-4', collapsed && 'justify-center px-0')} style={{ '--wails-draggable': 'drag' } as React.CSSProperties}>
        <BrandMark />
        {!collapsed && <span className="text-[14.5px] font-semibold tracking-[-0.02em] text-text-primary">Host Vault</span>}
      </div>

      <nav className="relative mt-1 px-3">
        {/* Sliding indicator: one element that glides between items */}
        <span
          aria-hidden
          className="absolute left-3 right-3 top-0 rounded-[var(--r-md)] border border-[var(--hair)] bg-[var(--canvas)] shadow-e1 transition-[transform,opacity] duration-300 ease-expo"
          style={{
            height: ITEM_H,
            transform: `translateY(${Math.max(activeIndex, 0) * (ITEM_H + GAP)}px)`,
            opacity: activeIndex === -1 ? 0 : 1,
          }}
        />
        <ul className="relative flex flex-col" style={{ gap: GAP }}>
          {navItems.map((item) => (
            <li key={item.path}>
              <NavLink to={item.path} className={({ isActive }) => linkClass(isActive)} style={{ height: ITEM_H }}>
                {({ isActive }) => (
                  <>
                    <span className={cn('flex-shrink-0 transition-colors duration-150', isActive && 'text-primary')}>{item.icon}</span>
                    {label(item.label)}
                    {item.path === ROUTES.TERMINAL && tabCount > 0 && !collapsed && (
                      <span className="ml-auto rounded-md bg-primary/15 px-1.5 py-0.5 font-mono text-[11px] leading-none text-primary tnum">{tabCount}</span>
                    )}
                    {item.path === ROUTES.TERMINAL && tabCount > 0 && collapsed && (
                      <span className="absolute right-3 top-2.5 h-1.5 w-1.5 rounded-full bg-primary" />
                    )}
                  </>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <div className="mt-auto space-y-1 px-3 pb-3">
        <NavLink
          to={ROUTES.SETTINGS}
          className={() => linkClass(settingsActive) + (settingsActive ? ' bg-[var(--canvas)] border border-[var(--hair)] shadow-e1' : '')}
          style={{ height: ITEM_H }}
        >
          <span className={cn('flex-shrink-0', settingsActive && 'text-primary')}><Settings2 size={18} /></span>
          {label('Settings')}
        </NavLink>

        <button
          onClick={() => updateConfig({ sidebarCollapsed: !collapsed })}
          className={cn(
            'group/nav relative flex h-9 w-full items-center gap-3 rounded-[var(--r-md)] px-3 text-[13px] text-text-muted transition-colors hover:bg-[var(--wash)] hover:text-text-primary',
            collapsed && 'justify-center px-0'
          )}
          aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
        >
          {collapsed ? <PanelLeftOpen size={17} /> : <PanelLeftClose size={17} />}
          {!collapsed && <span>Collapse</span>}
        </button>

        {/* Vault state: tells you whose vault is open and whether it syncs */}
        <div className={cn('mt-1 flex items-center gap-2.5 rounded-[var(--r-md)] border border-[var(--hair)] bg-[var(--sink)] p-2.5', collapsed && 'justify-center p-2')}
          title={isGuestMode ? 'Guest vault (local only)' : user?.email}
        >
          <span className={cn('status-dot flex-shrink-0', !isGuestMode && 'live')} style={{ ['--dot' as any]: isGuestMode ? 'var(--color-warning)' : 'var(--color-success)' }} />
          {!collapsed && (
            <div className="min-w-0 leading-tight">
              <p className="truncate text-xs font-medium text-text-primary">{isGuestMode ? 'Guest vault' : 'Vault unlocked'}</p>
              <p className="truncate text-[11px] text-text-muted">{isGuestMode ? 'Local only, no sync' : user?.email}</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  );
};
