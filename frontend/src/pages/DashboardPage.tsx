import React, { useEffect, useMemo, useState } from 'react';
import { ArrowUpRight, Layers, Plus, Search, TerminalSquare, Star, KeyRound, Server, FolderOpen, Clock } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../lib/constants';
import { useConnectionStore } from '../store/connectionStore';
import { useAuthStore } from '../store/authStore';
import { useTerminalStore } from '../store/terminalStore';
import { loadConnectionsFromFile } from '../lib/storage/connectionStorage';
import { WorkspaceManager } from '../components/terminal/WorkspaceManager';
import { getWorkspaceMetadata } from '../lib/workspaceSerializer';
import { Button } from '../components/ui/Button';
import { Kbd } from '../components/ui/Kbd';
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { HostMonogram, getHostEnv, envLabel, envToneOf } from '../components/connections/HostMonogram';
import { OPEN_PALETTE_EVENT } from '../components/layout/CommandPalette';
import { useAppStore } from '../store/appStore';
import type { SSHConnection } from '../types';

const greeting = () => {
  const h = new Date().getHours();
  return h < 5 ? 'Still up' : h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
};

const ago = (iso: string) => {
  const diff = Date.now() - new Date(iso).getTime();
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  return d < 30 ? `${d}d ago` : new Date(iso).toLocaleDateString();
};

/** Pointer-tracked spotlight: feeds --mx/--my to the .spot pseudo element. */
const trackPointer = (e: React.MouseEvent<HTMLElement>) => {
  const r = e.currentTarget.getBoundingClientRect();
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
};

const HostTile: React.FC<{ conn: SSHConnection; onOpen: () => void }> = ({ conn, onOpen }) => {
  const env = getHostEnv(conn);
  return (
    <button
      onClick={onOpen}
      onMouseMove={trackPointer}
      className="spot group flex items-center gap-3 rounded-[var(--r-lg)] border border-[var(--hair)] bg-[var(--panel)] p-3 text-left shadow-e1 transition-[border-color,transform] duration-200 ease-expo hover:-translate-y-px"
    >
      <HostMonogram connection={conn} />
      <span className="min-w-0 flex-1">
        <span className="flex items-center gap-2">
          <span className="truncate text-sm font-medium text-text-primary">{conn.name}</span>
          {env !== 'none' && (
            <span className="rounded px-1.5 py-px text-[10px] font-semibold uppercase tracking-wide" style={{ color: envToneOf(env), background: `color-mix(in srgb, ${envToneOf(env)} 14%, transparent)` }}>
              {envLabel[env]}
            </span>
          )}
        </span>
        <span className="block truncate font-mono text-xs text-text-muted">{conn.username}@{conn.host}{conn.port !== 22 ? `:${conn.port}` : ''}</span>
      </span>
      <ArrowUpRight size={16} className="flex-shrink-0 -translate-x-1 text-text-muted opacity-0 transition-all duration-200 ease-expo group-hover:translate-x-0 group-hover:text-primary group-hover:opacity-100" />
    </button>
  );
};

/** Workspace thumbnail: draws the saved layout as a mini grid, one block per tab. */
const LayoutThumb: React.FC<{ tabs: number }> = ({ tabs }) => {
  const n = Math.min(Math.max(tabs, 1), 6);
  const cols = n <= 1 ? 1 : n <= 4 ? 2 : 3;
  return (
    <div className="grid h-14 w-[84px] flex-shrink-0 gap-1 rounded-lg border border-[var(--hair)] bg-[var(--color-background)] p-1.5" style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}>
      {Array.from({ length: n }).map((_, i) => (
        <span key={i} className="rounded-[3px] border border-[var(--hair-strong)] bg-[var(--raised)] transition-colors duration-200 group-hover:border-primary/50 group-hover:bg-primary/10" />
      ))}
    </div>
  );
};

export const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const { connections, setSelectedConnection, setConnections } = useConnectionStore();
  const { isGuestMode, user } = useAuthStore();
  const { workspaces, loadWorkspace, createLocalTerminal } = useTerminalStore();
  const { addToast } = useAppStore();
  const [showWorkspaceManager, setShowWorkspaceManager] = useState(false);
  const [loadingWorkspace, setLoadingWorkspace] = useState<string | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    const load = async () => {
      try {
        setConnections(await loadConnectionsFromFile(isGuestMode, user?.id));
      } catch (e) {
        console.error('Failed to load connections:', e);
        const stored = localStorage.getItem('ssh-connections');
        if (stored) {
          try { setConnections(JSON.parse(stored).connections || []); } catch (err) { console.error(err); }
        }
      } finally {
        setLoaded(true);
      }
    };
    load();
  }, [setConnections, isGuestMode, user?.id]);

  const favorites = useMemo(() => connections.filter((c) => c.isFavorite).slice(0, 6), [connections]);
  const recent = useMemo(
    () => [...connections].sort((a, b) => +new Date(b.updatedAt) - +new Date(a.updatedAt)).slice(0, 6),
    [connections]
  );
  const keyAuth = connections.filter((c) => c.privateKeyEncrypted).length;
  const favCount = connections.filter((c) => c.isFavorite).length;

  const openHost = (c: SSHConnection) => { setSelectedConnection(c); navigate(ROUTES.CONNECTIONS); };

  const handleLoadWorkspace = async (id: string) => {
    setLoadingWorkspace(id);
    try {
      await loadWorkspace(id);
      navigate(ROUTES.TERMINAL);
    } catch (error) {
      console.error('Failed to load workspace:', error);
      addToast({ type: 'error', title: 'Could not open workspace', message: 'The saved layout failed to load.' });
    } finally {
      setLoadingWorkspace(null);
    }
  };

  const newTerminal = async () => {
    try { await createLocalTerminal(); navigate(ROUTES.TERMINAL); } catch (e) { console.error(e); }
  };

  const name = user?.email?.split('@')[0];

  return (
    <div className="space-y-6">
      <PageHeader
        title={`${greeting()}${name ? `, ${name}` : ''}`}
        description={
          connections.length > 0
            ? `${connections.length} host${connections.length === 1 ? '' : 's'} in your vault${isGuestMode ? ', stored on this device only.' : '.'}`
            : 'Your vault is empty. Add a host to start connecting.'
        }
        actions={
          <>
            <Button variant="secondary" leftIcon={<TerminalSquare size={15} />} onClick={newTerminal}>New terminal</Button>
            <Button leftIcon={<Plus size={15} />} onClick={() => navigate(ROUTES.CONNECTIONS)}>Add host</Button>
          </>
        }
      />

      {/* Launcher + vault composition */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_300px]">
        <button
          onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
          className="group panel flex min-h-[132px] flex-col justify-between p-5 text-left transition-[border-color] duration-200 hover:border-[var(--hair-strong)]"
        >
          <span className="label-sm">Jump to anything</span>
          <span className="flex items-center gap-3 font-mono text-[17px] text-text-muted transition-colors group-hover:text-text-secondary">
            <span className="text-primary">❯</span>
            <span>ssh <span className="text-text-secondary">user@</span>host</span>
            <span className="ml-1 h-5 w-[2px] rounded bg-primary/70" />
          </span>
          <span className="flex items-center gap-2 text-[13px] text-text-muted">
            <Search size={13} /> Search hosts, workspaces, pages and themes
            <span className="ml-auto flex gap-1"><Kbd>Ctrl</Kbd><Kbd>K</Kbd></span>
          </span>
        </button>

        <div className="panel flex flex-col justify-between gap-4 p-5">
          <div className="grid grid-cols-3 divide-x divide-[var(--hair)]">
            {[
              { v: connections.length, l: 'Hosts' },
              { v: favCount, l: 'Starred' },
              { v: workspaces.length, l: 'Layouts' },
            ].map((s) => (
              <div key={s.l} className="px-3 first:pl-0 last:pr-0">
                <p className="text-[26px] font-semibold leading-none tracking-tight text-text-primary tnum">{s.v}</p>
                <p className="mt-1.5 text-xs text-text-muted">{s.l}</p>
              </div>
            ))}
          </div>
          <div>
            <div className="mb-2 flex items-center justify-between text-xs text-text-muted">
              <span className="flex items-center gap-1.5"><KeyRound size={12} /> Key-based auth</span>
              <span className="font-mono tnum">{keyAuth}/{connections.length}</span>
            </div>
            <div className="h-1.5 overflow-hidden rounded-full bg-[var(--color-background)]">
              <div className="h-full rounded-full bg-primary transition-[width] duration-700 ease-expo" style={{ width: `${connections.length ? (keyAuth / connections.length) * 100 : 0}%` }} />
            </div>
          </div>
        </div>
      </div>

      {/* Favorites + recent */}
      <div className="grid gap-4 lg:grid-cols-[minmax(0,1fr)_340px]">
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-medium text-text-primary"><Star size={14} className="text-warning" /> Pinned hosts</h2>
            <button onClick={() => navigate(ROUTES.CONNECTIONS)} className="text-[13px] text-text-muted transition-colors hover:text-primary">View all</button>
          </div>
          {!loaded ? (
            <div className="grid gap-3 md:grid-cols-2">{[0, 1, 2, 3].map((i) => <div key={i} className="skeleton h-[62px]" />)}</div>
          ) : favorites.length > 0 ? (
            <div className="grid gap-3 md:grid-cols-2">
              {favorites.map((c) => <HostTile key={c.id} conn={c} onOpen={() => openHost(c)} />)}
            </div>
          ) : (
            <EmptyState
              compact
              icon={<Star size={18} />}
              title="Pin the hosts you use daily"
              description="Star a host on the Connections page and it lands here, one click from a shell."
              action={<Button variant="secondary" size="sm" onClick={() => navigate(ROUTES.CONNECTIONS)}>Go to connections</Button>}
            />
          )}
        </section>

        <section className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-medium text-text-primary"><Clock size={14} className="text-text-muted" /> Recently changed</h2>
          <div className="panel divide-y divide-[var(--hair)] overflow-hidden">
            {!loaded ? (
              [0, 1, 2].map((i) => <div key={i} className="skeleton m-3 h-8" />)
            ) : recent.length > 0 ? (
              recent.map((c) => (
                <button key={c.id} onClick={() => openHost(c)} className="group flex w-full items-center gap-3 px-3.5 py-2.5 text-left transition-colors hover:bg-[var(--wash)]">
                  <Server size={14} className="flex-shrink-0 text-text-muted transition-colors group-hover:text-primary" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[13px] font-medium text-text-primary">{c.name}</span>
                    <span className="block truncate font-mono text-[11px] text-text-muted">{c.host}:{c.port}</span>
                  </span>
                  <span className="flex-shrink-0 text-[11px] text-text-muted">{ago(c.updatedAt)}</span>
                </button>
              ))
            ) : (
              <p className="px-4 py-8 text-center text-[13px] text-text-muted">Hosts you add or edit appear here.</p>
            )}
          </div>
        </section>
      </div>

      {/* Workspaces */}
      {workspaces.length > 0 && (
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="flex items-center gap-2 text-sm font-medium text-text-primary"><Layers size={14} className="text-info" /> Saved layouts</h2>
            <button onClick={() => setShowWorkspaceManager(true)} className="text-[13px] text-text-muted transition-colors hover:text-primary">Manage</button>
          </div>
          <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
            {workspaces.slice(0, 6).map((w) => {
              const m = getWorkspaceMetadata(w);
              const busy = loadingWorkspace === w.id;
              return (
                <button
                  key={w.id}
                  disabled={busy}
                  onClick={() => handleLoadWorkspace(w.id)}
                  onMouseMove={trackPointer}
                  className="spot group flex items-center gap-4 rounded-[var(--r-lg)] border border-[var(--hair)] bg-[var(--panel)] p-3 text-left shadow-e1 transition-[border-color,transform,opacity] duration-200 ease-expo hover:-translate-y-px disabled:cursor-wait disabled:opacity-60"
                >
                  <LayoutThumb tabs={m.tabCount} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-medium text-text-primary">{m.name}</span>
                    <span className="block truncate text-xs text-text-muted">
                      {m.description || `${m.tabCount} ${m.tabCount === 1 ? 'tab' : 'tabs'}`}
                    </span>
                    <span className="mt-1 block text-[11px] text-text-muted">{m.tabCount} {m.tabCount === 1 ? 'tab' : 'tabs'} · saved {ago(m.updatedAt || m.createdAt)}</span>
                  </span>
                  <FolderOpen size={15} className="flex-shrink-0 text-text-muted opacity-0 transition-opacity duration-200 group-hover:opacity-100" />
                </button>
              );
            })}
          </div>
        </section>
      )}

      <WorkspaceManager isOpen={showWorkspaceManager} onClose={() => setShowWorkspaceManager(false)} />
    </div>
  );
};
