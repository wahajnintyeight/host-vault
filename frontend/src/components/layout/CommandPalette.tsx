import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CornerDownLeft, Home, Server, Code, Settings2, TerminalSquare, PanelLeft, Palette, Layers, Search, ArrowUp, ArrowDown, Plus,
} from 'lucide-react';
import { ROUTES } from '../../lib/constants';
import { themes, applyTheme, type ThemeName } from '../../lib/themes';
import { useConnectionStore } from '../../store/connectionStore';
import { useTerminalStore } from '../../store/terminalStore';
import { useUserConfigStore } from '../../store/userConfigStore';
import { Kbd } from '../ui/Kbd';
import { cn } from '../../lib/utils';

export const OPEN_PALETTE_EVENT = 'hv:palette';

interface Item {
  id: string;
  group: string;
  label: string;
  hint?: string;
  icon: React.ReactNode;
  keywords?: string;
  run: () => void;
  onHighlight?: () => void;
}

/** Subsequence fuzzy score; higher is better, -1 means no match. */
const score = (query: string, text: string): number => {
  if (!query) return 0;
  const q = query.toLowerCase();
  const t = text.toLowerCase();
  const direct = t.indexOf(q);
  if (direct !== -1) return 100 - direct;
  let qi = 0, last = -2, s = 0;
  for (let i = 0; i < t.length && qi < q.length; i++) {
    if (t[i] === q[qi]) { s += last === i - 1 ? 3 : 1; last = i; qi++; }
  }
  return qi === q.length ? s : -1;
};

export const CommandPalette: React.FC = () => {
  const navigate = useNavigate();
  const { connections, setSelectedConnection } = useConnectionStore();
  const { workspaces, loadWorkspace, createLocalTerminal } = useTerminalStore();
  const { config, updateConfig } = useUserConfigStore();

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  const listRef = useRef<HTMLDivElement>(null);
  const committed = useRef(false);

  const close = useCallback(() => {
    setOpen(false);
    setQuery('');
    setActive(0);
    // Roll back any live theme preview that wasn't committed
    if (!committed.current) applyTheme(config.theme);
    committed.current = false;
  }, [config.theme]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((o) => !o);
      }
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        updateConfig({ sidebarOpen: !config.sidebarOpen });
      }
    };
    const onOpen = () => setOpen(true);
    window.addEventListener('keydown', onKey);
    window.addEventListener(OPEN_PALETTE_EVENT, onOpen);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener(OPEN_PALETTE_EVENT, onOpen);
    };
  }, [config.sidebarOpen, updateConfig]);

  const items: Item[] = useMemo(() => {
    const go = (path: string) => () => navigate(path);
    const list: Item[] = [
      { id: 'nav-dash', group: 'Go to', label: 'Dashboard', icon: <Home size={16} />, run: go(ROUTES.DASHBOARD) },
      { id: 'nav-conn', group: 'Go to', label: 'Connections', icon: <Server size={16} />, run: go(ROUTES.CONNECTIONS) },
      { id: 'nav-cmd', group: 'Go to', label: 'Commands', icon: <Code size={16} />, run: go(ROUTES.COMMANDS) },
      { id: 'nav-term', group: 'Go to', label: 'Terminal', icon: <TerminalSquare size={16} />, run: go(ROUTES.TERMINAL) },
      { id: 'nav-set', group: 'Go to', label: 'Settings', icon: <Settings2 size={16} />, run: go(ROUTES.SETTINGS) },
      {
        id: 'act-term', group: 'Actions', label: 'New local terminal', icon: <Plus size={16} />, keywords: 'open shell powershell',
        run: () => { createLocalTerminal().then(() => navigate(ROUTES.TERMINAL)).catch(console.error); },
      },
      {
        id: 'act-side', group: 'Actions', label: 'Toggle sidebar', hint: 'Ctrl B', icon: <PanelLeft size={16} />,
        run: () => updateConfig({ sidebarOpen: !config.sidebarOpen }),
      },
    ];
    connections.forEach((c) =>
      list.push({
        id: `conn-${c.id}`, group: 'Hosts', label: c.name, hint: `${c.username}@${c.host}`, icon: <Server size={16} />,
        keywords: `${c.host} ${c.username} ${(c.tags || []).join(' ')}`,
        run: () => { setSelectedConnection(c); navigate(ROUTES.CONNECTIONS); },
      })
    );
    workspaces.forEach((w) =>
      list.push({
        id: `ws-${w.id}`, group: 'Workspaces', label: `Open ${w.name}`, hint: `${w.tabs.length} tab${w.tabs.length === 1 ? '' : 's'}`,
        icon: <Layers size={16} />,
        run: () => { loadWorkspace(w.id).then(() => navigate(ROUTES.TERMINAL)).catch(console.error); },
      })
    );
    (Object.keys(themes) as ThemeName[]).forEach((name) =>
      list.push({
        id: `theme-${name}`, group: 'Theme', label: themes[name].displayName, hint: name === config.theme ? 'current' : undefined,
        icon: (
          <span
            className="block h-4 w-4 rounded-full border border-white/15"
            style={{ background: `linear-gradient(135deg, ${themes[name].colors.primary.DEFAULT} 50%, ${themes[name].colors.background.DEFAULT} 50%)` }}
          />
        ),
        keywords: 'theme appearance color',
        run: () => { committed.current = true; updateConfig({ theme: name }); },
        onHighlight: () => applyTheme(name),
      })
    );
    return list;
  }, [navigate, connections, workspaces, config.theme, config.sidebarOpen, updateConfig, setSelectedConnection, createLocalTerminal, loadWorkspace]);

  const results = useMemo(() => {
    if (!query.trim()) {
      const order = ['Go to', 'Hosts', 'Workspaces', 'Actions'];
      return items.filter((i) => i.group !== 'Theme').sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
    }
    return items
      .map((i) => ({ i, s: Math.max(score(query, i.label), score(query, `${i.keywords ?? ''} ${i.hint ?? ''}`) - 20) }))
      .filter((r) => r.s >= 0)
      .sort((a, b) => b.s - a.s)
      .map((r) => r.i);
  }, [items, query]);

  useEffect(() => setActive(0), [query, open]);

  // Live-preview themes as they're highlighted
  useEffect(() => {
    if (open) results[active]?.onHighlight?.();
  }, [active, results, open]);

  useEffect(() => {
    listRef.current?.querySelector<HTMLElement>(`[data-idx="${active}"]`)?.scrollIntoView({ block: 'nearest' });
  }, [active]);

  if (!open) return null;

  const runItem = (item?: Item) => {
    if (!item) return;
    item.run();
    if (item.group !== 'Theme') committed.current = false;
    close();
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, results.length - 1)); }
    else if (e.key === 'ArrowUp') { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)); }
    else if (e.key === 'Enter') { e.preventDefault(); runItem(results[active]); }
    else if (e.key === 'Escape') { e.preventDefault(); close(); }
  };

  let lastGroup = '';
  return (
    <div className="fixed inset-0 z-[70] flex items-start justify-center bg-black/50 pt-[14vh] backdrop-blur-[3px]" onMouseDown={close}>
      <div
        className="animate-rise w-full max-w-[580px] overflow-hidden rounded-[var(--r-xl)] border border-[var(--hair-strong)] bg-[var(--panel)] shadow-pop"
        onMouseDown={(e) => e.stopPropagation()}
        onKeyDown={onKeyDown}
        role="dialog"
        aria-label="Command palette"
      >
        <div className="hairline-b flex items-center gap-3 px-4">
          <Search size={16} className="text-text-muted" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to a host, page, workspace or theme…"
            className="h-13 h-[52px] w-full bg-transparent text-[15px] text-text-primary outline-none placeholder:text-text-muted"
          />
          <Kbd>Esc</Kbd>
        </div>

        <div ref={listRef} className="max-h-[360px] overflow-y-auto p-2">
          {results.length === 0 && (
            <p className="px-3 py-10 text-center text-sm text-text-muted">No matches for “{query}”.</p>
          )}
          {results.map((item, idx) => {
            const showGroup = item.group !== lastGroup;
            lastGroup = item.group;
            const isActive = idx === active;
            return (
              <React.Fragment key={item.id}>
                {showGroup && <div className="label-sm px-3 pb-1 pt-3 first:pt-1">{item.group}</div>}
                <button
                  data-idx={idx}
                  onMouseMove={() => setActive(idx)}
                  onClick={() => runItem(item)}
                  className={cn(
                    'flex h-10 w-full items-center gap-3 rounded-[var(--r-md)] px-3 text-left text-sm transition-colors duration-100',
                    isActive ? 'bg-[var(--wash)] text-text-primary' : 'text-text-secondary'
                  )}
                >
                  <span className={cn('flex-shrink-0', isActive ? 'text-primary' : 'text-text-muted')}>{item.icon}</span>
                  <span className="flex-1 truncate">{item.label}</span>
                  {item.hint && <span className="font-mono text-xs text-text-muted">{item.hint}</span>}
                  {isActive && <CornerDownLeft size={13} className="text-text-muted" />}
                </button>
              </React.Fragment>
            );
          })}
        </div>

        <div className="hairline-t flex items-center gap-4 bg-[var(--sink)] px-4 py-2.5 text-xs text-text-muted">
          <span className="flex items-center gap-1.5"><Kbd><ArrowUp size={10} /></Kbd><Kbd><ArrowDown size={10} /></Kbd> navigate</span>
          <span className="flex items-center gap-1.5"><Kbd><CornerDownLeft size={10} /></Kbd> select</span>
          <span className="ml-auto flex items-center gap-1.5"><Palette size={12} /> themes preview live</span>
        </div>
      </div>
    </div>
  );
};
