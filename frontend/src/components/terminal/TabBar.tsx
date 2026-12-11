import React, { useEffect, useRef } from 'react';
import {
  SortableContext,
  horizontalListSortingStrategy,
} from '@dnd-kit/sortable';
import { Plus, Zap } from 'lucide-react';
import { TerminalTab, SessionType } from '../../types/terminal';
import { Tab } from './Tab';

interface TabBarProps {
  tabs: TerminalTab[];
  activeTabId: string | null;
  onTabActivate: (tabId: string) => void;
  onTabClose: (tabId: string) => void;
  onTabDuplicate: (tabId: string) => void;
  onTabReorder: (fromIndex: number, toIndex: number) => void;
  onTabRename?: (tabId: string, newTitle: string) => void;
  onNewTab: () => void;
  onQuickConnect?: () => void;
  onCloseOthers?: (tabId: string) => void;
  onCloseRight?: (tabId: string) => void;
  onCloseAll?: () => void;
  onSaveAsWorkspace?: (tabId: string) => void;
  getSessionType?: (tabId: string) => SessionType | undefined;
}

/**
 * Tab bar container - Drag context moved to parent
 */
export const TabBar: React.FC<TabBarProps> = ({
  tabs,
  activeTabId,
  onTabActivate,
  onTabClose,
  onTabDuplicate,
  onTabRename,
  onNewTab,
  onQuickConnect,
  onCloseOthers,
  onCloseRight,
  onCloseAll,
  onSaveAsWorkspace,
  getSessionType,
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  // Keep the active tab (including a freshly opened one) in view
  useEffect(() => {
    if (!activeTabId) return;
    scrollRef.current
      ?.querySelector<HTMLElement>(`[data-tab-id="${activeTabId}"]`)
      ?.scrollIntoView({ inline: 'nearest', block: 'nearest', behavior: 'smooth' });
  }, [activeTabId, tabs.length]);

  // Vertical wheel scrolls the strip sideways
  const onWheel = (e: React.WheelEvent) => {
    if (scrollRef.current && Math.abs(e.deltaY) > Math.abs(e.deltaX)) scrollRef.current.scrollLeft += e.deltaY;
  };

  return (
    <div
      className="flex items-center h-full min-w-0 bg-transparent relative z-20"
      style={{ '--wails-draggable': 'no-drag' } as React.CSSProperties}
    >
      {/* Scrollable tab container */}
      <div ref={scrollRef} onWheel={onWheel} className="flex-1 overflow-x-auto overflow-y-hidden h-full [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
        <SortableContext
          items={tabs.map((tab) => tab.id)}
          strategy={horizontalListSortingStrategy}
        >
          <div className="flex min-w-min h-full items-center gap-1">
            {tabs.map((tab, index) => (
              <div key={tab.id} className="group flex items-center">
                <Tab
                  tab={tab}
                  sessionType={getSessionType?.(tab.id)}
                  isActive={tab.id === activeTabId}
                  tabIndex={index}
                  tabCount={tabs.length}
                  onActivate={() => onTabActivate(tab.id)}
                  onClose={() => onTabClose(tab.id)}
                  onDuplicate={() => onTabDuplicate(tab.id)}
                  onRename={onTabRename ? (title) => onTabRename(tab.id, title) : undefined}
                  onCloseOthers={onCloseOthers ? () => onCloseOthers(tab.id) : undefined}
                  onCloseRight={onCloseRight ? () => onCloseRight(tab.id) : undefined}
                  onCloseAll={onCloseAll}
                  onSaveAsWorkspace={onSaveAsWorkspace ? () => onSaveAsWorkspace(tab.id) : undefined}
                />
              </div>
            ))}
          </div>
        </SortableContext>
      </div>

      {/* New tab button */}
      <button
        onClick={onNewTab}
        className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-[var(--r-md)] text-text-secondary transition-colors duration-150 hover:bg-[var(--wash)] hover:text-text-primary active:translate-y-px"
        aria-label="New tab"
        style={{ '--wails-draggable': 'no-drag' } as React.CSSProperties}
      >
        <Plus className="w-4 h-4" />
      </button>

      {/* Quick connect button */}
      {onQuickConnect && (
        <button
          onClick={onQuickConnect}
          className="flex-shrink-0 p-1.5 mx-1 rounded transition-colors duration-150
            hover:bg-primary/10 text-text-secondary hover:text-primary"
          aria-label="Quick connect"
          title="Quick SSH connection"
          style={{ '--wails-draggable': 'no-drag' } as React.CSSProperties}
        >
          <Zap className="w-4 h-4" />
        </button>
      )}
    </div>
  );
};
