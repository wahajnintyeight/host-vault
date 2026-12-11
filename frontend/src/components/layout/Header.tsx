import React, { useEffect, useState } from 'react';
import { PanelLeft, TerminalSquare, Search } from 'lucide-react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useUserConfigStore } from '../../store/userConfigStore';
import { WindowControls } from './WindowControls';
import { UserMenu } from '../ui/UserMenu';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { Input } from '../ui/Input';
import { Kbd } from '../ui/Kbd';
import { useAppStore } from '../../store/appStore';
import { OPEN_PALETTE_EVENT } from './CommandPalette';
import { WindowMaximize } from '../../../wailsjs/go/main/App';
import { ROUTES } from '../../lib/constants';
import { TabBar } from '../terminal/TabBar';
import { useTerminalStore } from '../../store/terminalStore';
import { getActiveSessionId } from '../../lib/terminalUtils';
import {
  closestCenter,
} from '@dnd-kit/core';

export const Header: React.FC = () => {
  const { updateConfig, config } = useUserConfigStore();
  const { addToast } = useAppStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveWorkspaceName, setSaveWorkspaceName] = useState('');
  const [saveWorkspaceDescription, setSaveWorkspaceDescription] = useState('');

  // Terminal store for tabs
  const {
    tabs,
    activeTabId,
    sessions,
    removeTab,
    setActiveTab,
    updateTabTitle,
    reorderTabs,
    duplicateTab,
    createLocalTerminal,
    saveWorkspace,
  } = useTerminalStore();

  const isTerminalPage = location.pathname === ROUTES.TERMINAL;

  // Tab shortcuts use Shift so they never collide with shell keys (Ctrl+W, Ctrl+T)
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!e.ctrlKey && !e.metaKey) return;
      const key = e.key.toLowerCase();
      const idx = tabs.findIndex((t) => t.id === activeTabId);
      if (e.shiftKey && key === 't') {
        e.preventDefault();
        void handleNewTab();
      } else if (e.shiftKey && key === 'w' && activeTabId) {
        e.preventDefault();
        removeTab(activeTabId);
      } else if (key === 'tab' && tabs.length > 1) {
        e.preventDefault();
        const next = (idx + (e.shiftKey ? -1 : 1) + tabs.length) % tabs.length;
        handleTabSelect(tabs[next].id);
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tabs, activeTabId, isTerminalPage]);

  const toggleSidebar = () => {
    updateConfig({ sidebarOpen: !config.sidebarOpen });
  };

  const handleDoubleClick = (e: React.MouseEvent) => {
    // Only trigger on the header itself, not on interactive elements
    if ((e.target as HTMLElement).closest('.no-drag, [data-tab], button, input, textarea, [role="menu"]')) return;
    
    if (typeof window !== 'undefined' && window.go && window.go.main && window.go.main.App) {
      WindowMaximize().catch(() => {});
    }
  };

  const handleHeaderClick = () => {
    navigate(ROUTES.DASHBOARD);
  };

  // Terminal tab handlers
  const handleTabSelect = (tabId: string) => {
    setActiveTab(tabId);
    // Navigate to terminal page if not already there
    if (!isTerminalPage) {
      navigate(ROUTES.TERMINAL);
    }
  };

  const handleTabClose = (tabId: string) => removeTab(tabId);
  const handleTabRename = (tabId: string, newTitle: string) => updateTabTitle(tabId, newTitle);
  const handleTabReorder = (fromIndex: number, toIndex: number) => reorderTabs(fromIndex, toIndex);
  
  const handleTabDuplicate = (tabId: string) => {
    duplicateTab(tabId).catch(console.error);
  };

  const handleNewTab = async () => {
    try {
      await createLocalTerminal();
      // Navigate to terminal page after creating new tab
      if (!isTerminalPage) {
        navigate(ROUTES.TERMINAL);
      }
    } catch (error) {
      console.error('Failed to create terminal:', error);
    }
  };

  const handleCloseOthers = (tabId: string) => {
    tabs.filter((t) => t.id !== tabId).forEach((t) => removeTab(t.id));
  };

  const handleCloseRight = (tabId: string) => {
    const idx = tabs.findIndex((t) => t.id === tabId);
    if (idx !== -1) tabs.slice(idx + 1).forEach((t) => removeTab(t.id));
  };

  const handleCloseAll = () => tabs.forEach((t) => removeTab(t.id));
  
  const handleSaveAsWorkspace = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (tab) {
      setSaveWorkspaceName(tab.title || 'My Workspace');
      setSaveWorkspaceDescription('');
      setShowSaveDialog(true);
    }
  };

  const handleSaveWorkspace = () => {
    if (!saveWorkspaceName.trim()) return;
    
    saveWorkspace(saveWorkspaceName.trim(), saveWorkspaceDescription.trim() || undefined);
    setShowSaveDialog(false);
    setSaveWorkspaceName('');
    setSaveWorkspaceDescription('');
    
    addToast({ type: 'success', title: 'Workspace saved', message: 'Find it on the dashboard or in the command palette.', duration: 2500 });
  };
  
  const getSessionType = (tabId: string) => {
    const tab = tabs.find(t => t.id === tabId);
    if (!tab) return undefined;
    const sessionId = getActiveSessionId(tab);
    if (!sessionId) return undefined;
    return sessions.get(sessionId)?.type;
  };

  // Check if there are any local terminal tabs open
  const hasLocalTerminal = tabs.some(tab => {
    const sessionId = getActiveSessionId(tab);
    if (!sessionId) return false;
    const session = sessions.get(sessionId);
    return session?.type === 'local'; // Using string value instead of enum for safety
  });

  const hasSSHTerminal = tabs.some(tab => {
    const sessionId = getActiveSessionId(tab);
    if (!sessionId) return false;
    const session = sessions.get(sessionId);
    return session?.type === 'ssh'; // Using string value instead of enum for safety
  });

  // Open terminal button handler - creates a local terminal when clicked
  const handleOpenTerminal = async () => {
    if (!hasLocalTerminal) {
      // Create a new local terminal if none exist
      try {
        await createLocalTerminal();
      } catch (error) {
        console.error('Failed to create terminal:', error);
      }
    }
    navigate(ROUTES.TERMINAL);
  };

  return (
    <header
      className="flex h-12 flex-shrink-0 items-center gap-2 px-2 titlebar"
      style={{ '--wails-draggable': 'drag' } as React.CSSProperties}
      onDoubleClick={handleDoubleClick}
    >
      {/* Sidebar toggle appears here only when the rail is hidden */}
      {!config.sidebarOpen && (
        <button
          onClick={toggleSidebar}
          aria-label="Show sidebar"
          className="no-drag flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[var(--r-md)] text-text-secondary transition-colors hover:bg-[var(--wash)] hover:text-text-primary"
        >
          <PanelLeft size={17} />
        </button>
      )}

      {/* Terminal tabs */}
      <div
        className="flex h-full min-w-0 flex-1 items-center gap-1"
        style={{ '--wails-draggable': 'drag' } as React.CSSProperties}
      >
        {tabs.length > 0 && (
          <TabBar
            tabs={tabs}
            activeTabId={isTerminalPage ? activeTabId : null}
            onTabActivate={handleTabSelect}
            onTabClose={handleTabClose}
            onTabRename={handleTabRename}
            onTabReorder={handleTabReorder}
            onTabDuplicate={handleTabDuplicate}
            onNewTab={handleNewTab}
            onCloseOthers={handleCloseOthers}
            onCloseRight={handleCloseRight}
            onCloseAll={handleCloseAll}
            onSaveAsWorkspace={handleSaveAsWorkspace}
            getSessionType={getSessionType}
          />
        )}
        {!hasLocalTerminal && (
          <button
            onClick={handleOpenTerminal}
            className="no-drag flex h-8 flex-shrink-0 items-center gap-2 rounded-[var(--r-md)] px-3 text-[13px] font-medium text-text-secondary transition-colors hover:bg-[var(--wash)] hover:text-text-primary"
            title="Open a local terminal"
          >
            <TerminalSquare size={15} />
            <span>Open terminal</span>
          </button>
        )}
      </div>

      {/* Command palette trigger */}
      <button
        onClick={() => window.dispatchEvent(new Event(OPEN_PALETTE_EVENT))}
        className="no-drag group hidden h-8 w-[268px] flex-shrink-0 items-center gap-2 rounded-[var(--r-md)] border border-[var(--hair)] bg-[var(--sink)] px-2.5 text-[13px] text-text-muted transition-colors hover:border-[var(--hair-strong)] hover:text-text-secondary lg:flex"
      >
        <Search size={14} />
        <span className="flex-1 text-left">Search or jump to…</span>
        <Kbd>Ctrl</Kbd><Kbd>K</Kbd>
      </button>

      <div className="no-drag flex flex-shrink-0 items-center gap-1">
        <UserMenu />
        <WindowControls />
      </div>

      <Modal
        isOpen={showSaveDialog}
        onClose={() => { setShowSaveDialog(false); setSaveWorkspaceName(''); setSaveWorkspaceDescription(''); }}
        title="Save as workspace"
        size="sm"
        footer={
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setShowSaveDialog(false)}>Cancel</Button>
            <Button onClick={handleSaveWorkspace} disabled={!saveWorkspaceName.trim()}>Save workspace</Button>
          </div>
        }
      >
        <div className="space-y-4">
          <Input
            label="Name"
            value={saveWorkspaceName}
            onChange={(e) => setSaveWorkspaceName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleSaveWorkspace()}
            placeholder="e.g. Production debugging"
            autoFocus
          />
          <div>
            <label className="mb-1.5 block text-[13px] font-medium text-text-secondary">Description <span className="text-text-muted">(optional)</span></label>
            <textarea
              value={saveWorkspaceDescription}
              onChange={(e) => setSaveWorkspaceDescription(e.target.value)}
              rows={3}
              placeholder="What is this layout for?"
              className="w-full resize-none rounded-[var(--r-md)] border border-border bg-[var(--color-background)] px-3 py-2 text-sm text-text-primary placeholder:text-text-muted focus:border-primary"
            />
          </div>
        </div>
      </Modal>
    </header>
  );
};
