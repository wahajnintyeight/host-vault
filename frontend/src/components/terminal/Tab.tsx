import React, { useState, useRef, useEffect } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Terminal, Server, X } from 'lucide-react';
import { TerminalTab, SessionType, TabAction } from '../../types/terminal';
import { TerminalContextMenu } from './TerminalContextMenu';

// Tabs we've already rendered: only brand-new tabs animate in, not every remount on navigation
const seenTabIds = new Set<string>();

interface TabProps {
  tab: TerminalTab;
  sessionType?: SessionType;
  isActive: boolean;
  tabIndex: number;
  tabCount: number;
  onActivate: () => void;
  onClose: () => void;
  onDuplicate: () => void;
  onRename?: (newTitle: string) => void;
  onCloseOthers?: () => void;
  onCloseRight?: () => void;
  onCloseAll?: () => void;
  onSaveAsWorkspace?: () => void;
}

export const Tab: React.FC<TabProps> = ({
  tab,
  sessionType = SessionType.Local,
  isActive,
  tabIndex,
  tabCount,
  onActivate,
  onClose,
  onDuplicate,
  onRename,
  onCloseOthers,
  onCloseRight,
  onCloseAll,
  onSaveAsWorkspace,
}) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editedTitle, setEditedTitle] = useState(tab.title);
  const [contextMenu, setContextMenu] = useState<{ x: number; y: number } | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const [closing, setClosing] = useState(false);
  const [entering] = useState(() => !seenTabIds.has(tab.id));
  useEffect(() => { seenTabIds.add(tab.id); }, [tab.id]);

  // Play the exit animation first; the store removal happens when it ends
  const requestClose = () => setClosing(true);

  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ 
    id: tab.id,
    data: {
      type: 'tab',
      tab,
      index: tabIndex,
    },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0 : 1, // Completely hide the original item while dragging, use overlay instead
  };

  useEffect(() => {
    if (isEditing && inputRef.current) {
      inputRef.current.focus();
      inputRef.current.select();
    }
  }, [isEditing]);

  const handleDoubleClick = () => {
    setIsEditing(true);
    setEditedTitle(tab.title);
  };

  const handleSave = () => {
    if (editedTitle.trim()) {
      onRename?.(editedTitle.trim());
      setIsEditing(false);
    } else {
      setEditedTitle(tab.title);
      setIsEditing(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleSave();
    } else if (e.key === 'Escape') {
      setEditedTitle(tab.title);
      setIsEditing(false);
    }
  };

  const handleClose = (e: React.MouseEvent) => {
    e.stopPropagation();
    requestClose();
  };

  // Middle-click closes, like every browser and terminal
  const handleAuxClick = (e: React.MouseEvent) => {
    if (e.button === 1) {
      e.preventDefault();
      e.stopPropagation();
      requestClose();
    }
  };

  const handleContextMenu = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setContextMenu({ x: e.clientX, y: e.clientY });
  };

  const handleContextMenuAction = (action: TabAction) => {
    switch (action) {
      case TabAction.Rename:
        setIsEditing(true);
        setEditedTitle(tab.title);
        break;
      case TabAction.Duplicate:
        onDuplicate();
        break;
      case TabAction.SaveAsWorkspace:
        onSaveAsWorkspace?.();
        break;
      case TabAction.Close:
        requestClose();
        break;
      case TabAction.CloseOthers:
        onCloseOthers?.();
        break;
      case TabAction.CloseRight:
        onCloseRight?.();
        break;
      case TabAction.CloseAll:
        onCloseAll?.();
        break;
    }
    setContextMenu(null);
  };

  const getIcon = () => {
    if (sessionType === SessionType.SSH) {
      return <Server className="w-3.5 h-3.5 flex-shrink-0" />;
    }
    return <Terminal className="w-3.5 h-3.5 flex-shrink-0" />;
  };

  if (isDragging) {
    return (
      <div
        ref={setNodeRef}
        style={style}
        className="flex h-8 min-w-fit max-w-[180px] items-center gap-2 rounded-[var(--r-md)] border border-dashed border-[var(--hair-strong)] px-3 opacity-60"
      >
        <span className="flex-shrink-0 text-text-muted">{getIcon()}</span>
        <span className="min-w-0 flex-1 truncate text-[13px] font-medium text-text-muted">{tab.title}</span>
      </div>
    );
  }

  return (
    <>
      <div
        ref={setNodeRef}
        {...attributes}
        {...listeners}
        style={{
          ...style,
          touchAction: 'none',
          '--wails-draggable': 'no-drag',
        } as React.CSSProperties}
        className={`
          group relative flex items-center gap-2 pl-2.5 pr-1.5 h-8 min-w-fit max-w-[200px]
          cursor-pointer select-none whitespace-nowrap rounded-[var(--r-md)] border
          ${closing ? 'tab-out' : entering ? 'tab-in' : ''}
          transition-[background-color,border-color,color,box-shadow] duration-150
          ${isActive
            ? 'border-[var(--hair)] bg-[var(--canvas)] text-text-primary shadow-e1'
            : 'border-transparent text-text-secondary hover:bg-[var(--wash)] hover:text-text-primary'
          }
        `}
        data-tab
        data-tab-id={tab.id}
        onClick={onActivate}
        onMouseDown={(e) => { if (e.button === 1) e.preventDefault(); }}
        onAuxClick={handleAuxClick}
        onAnimationEnd={(e) => { if (closing && e.animationName === 'tab-out') onClose(); }}
        onDoubleClick={handleDoubleClick}
        onContextMenu={handleContextMenu}
      >
        <span className={`flex-shrink-0 ${isActive ? 'text-primary' : 'text-text-muted'}`}>
          {getIcon()}
        </span>

        {isEditing ? (
          <input
            ref={inputRef}
            type="text"
            value={editedTitle}
            onChange={(e) => setEditedTitle(e.target.value)}
            onBlur={handleSave}
            onKeyDown={handleKeyDown}
            className="flex-1 min-w-0 bg-transparent text-text-primary text-[13px] font-medium outline-none border-b border-primary"
            onClick={(e) => e.stopPropagation()}
            onPointerDown={(e) => e.stopPropagation()}
            style={{ '--wails-draggable': 'no-drag' } as React.CSSProperties}
          />
        ) : (
          <span className="flex-1 min-w-0 truncate text-[13px] font-medium">
            {tab.title}
          </span>
        )}

        <button
          onClick={handleClose}
          onPointerDown={(e) => e.stopPropagation()}
          className={`
            ml-0.5 p-1 rounded-md flex-shrink-0 transition-all duration-150
            ${isActive ? 'opacity-70' : 'opacity-0'} group-hover:opacity-100
            hover:bg-[var(--wash-strong)]
          `}
          aria-label="Close tab"
          style={{ '--wails-draggable': 'no-drag' } as React.CSSProperties}
        >
          <X className="w-3 h-3 text-text-secondary" />
        </button>
      </div>

      {contextMenu && (
        <TerminalContextMenu
          x={contextMenu.x}
          y={contextMenu.y}
          onClose={() => setContextMenu(null)}
          onAction={handleContextMenuAction}
          tabCount={tabCount}
          tabIndex={tabIndex}
        />
      )}
    </>
  );
};
