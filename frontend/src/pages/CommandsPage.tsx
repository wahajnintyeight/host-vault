import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  Plus,
  Search,
  Edit2,
  Trash2,
  Copy,
  Download,
  Upload,
  Code2,
  Clock,
  Loader2,
  X,
  Check,
  Terminal,
  GripVertical,
} from 'lucide-react';
import { DndContext, closestCenter, KeyboardSensor, PointerSensor, useSensor, useSensors, DragEndEvent, DragStartEvent, DragOverlay } from '@dnd-kit/core';
import { SortableContext, sortableKeyboardCoordinates, useSortable, rectSortingStrategy, arrayMove } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { useSnippetsStore, Snippet } from '../store/snippetsStore';
import { useNavigate } from 'react-router-dom';
import { ROUTES } from '../lib/constants';
import { useTerminalStore } from '../store/terminalStore';
import { getActiveSessionId } from '../lib/terminalUtils';

import { ShowSaveFileDialog, ShowOpenFileDialog, WriteFile, ReadFile, WriteToTerminal } from '../../wailsjs/go/main/App';
const isWailsAvailable = (): boolean => {
  return typeof window !== 'undefined' && window.go?.main?.App;
};
import { PageHeader } from '../components/ui/PageHeader';
import { EmptyState } from '../components/ui/EmptyState';
import { Button } from '../components/ui/Button';

export const CommandsPage: React.FC = () => {
  const navigate = useNavigate();
  const { snippets, isLoading, loadSnippets, addSnippet, updateSnippet, deleteSnippet, reorderSnippets, exportSnippets, importSnippets } = useSnippetsStore();
  const { tabs, createLocalTerminal } = useTerminalStore();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingCommand, setEditingCommand] = useState<Snippet | null>(null);
  const [formData, setFormData] = useState({ name: '', command: '', description: '' });
  const [activeId, setActiveId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    loadSnippets();
  }, [loadSnippets]);

  const filteredCommands = snippets.filter((cmd) =>
    cmd.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cmd.command.toLowerCase().includes(searchQuery.toLowerCase()) ||
    cmd.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const activeCommand = activeId ? snippets.find(s => s.id === activeId) : null;

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id as string);
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    setActiveId(null);
    if (over && active.id !== over.id) {
      reorderSnippets(active.id as string, over.id as string);
    }
  };

  const handleSave = async () => {
    if (!formData.name || !formData.command) return;
    if (editingCommand) {
      await updateSnippet(editingCommand.id, formData);
    } else {
      await addSnippet(formData);
    }
    setFormData({ name: '', command: '', description: '' });
    setIsAddModalOpen(false);
    setEditingCommand(null);
  };

  const handleEdit = (cmd: Snippet) => {
    setEditingCommand(cmd);
    setFormData({ name: cmd.name, command: cmd.command, description: cmd.description || '' });
    setIsAddModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    await deleteSnippet(id);
  };

  const handleCopy = (command: string) => {
    navigator.clipboard.writeText(command);
  };

  const handleRunCommand = async (command: string) => {
    if (tabs.length === 0) {
      await createLocalTerminal();
    }
    navigate(ROUTES.TERMINAL);
    // Small delay to ensure terminal is ready
    setTimeout(() => {
      const activeTab = useTerminalStore.getState().tabs.find(t => t.id === useTerminalStore.getState().activeTabId);
      if (activeTab) {
          const sessionId = getActiveSessionId(activeTab);
          if (sessionId && isWailsAvailable()) {
            WriteToTerminal(sessionId, command + '\r');
          }
      }
    }, 300);
  };

  const handleExport = async () => {
    const data = exportSnippets();
    try {
      const filePath = await ShowSaveFileDialog('Export Commands', 'commands.json', 'json');
      if (filePath) {
        await WriteFile(filePath, data);
      }
    } catch (error) {
      console.error('Export failed:', error);
      // Fallback to browser download
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'commands.json';
      a.click();
      URL.revokeObjectURL(url);
    }
  };

  const handleImport = async () => {
    try {
      const filePath = await ShowOpenFileDialog('Import Commands', 'json');
      if (filePath) {
        const content = await ReadFile(filePath);
        await importSnippets(content);
      }
    } catch (error) {
      console.error('Import failed:', error);
      // Fallback to browser file input
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = '.json';
      input.onchange = async (e) => {
        const file = (e.target as HTMLInputElement).files?.[0];
        if (file) {
          const text = await file.text();
          await importSnippets(text);
        }
      };
      input.click();
    }
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Commands"
        description="Reusable snippets. Run one in the active terminal or copy it."
        actions={
          <>
            <Button variant="ghost" size="sm" leftIcon={<Upload className="w-4 h-4" />} onClick={handleImport}>Import</Button>
            <Button variant="ghost" size="sm" leftIcon={<Download className="w-4 h-4" />} onClick={handleExport} disabled={snippets.length === 0}>Export</Button>
            <Button leftIcon={<Plus className="w-4 h-4" />} onClick={() => { setEditingCommand(null); setFormData({ name: '', command: '', description: '' }); setIsAddModalOpen(true); }}>
              Add command
            </Button>
          </>
        }
      />

      <div className="relative max-w-md">
        <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Filter by name, command or description"
          className="h-10 w-full rounded-[var(--r-md)] border border-border bg-[var(--color-background)] pl-9 pr-3 text-sm text-text-primary shadow-[0_1px_2px_rgb(0_0_0/0.25)_inset] transition-[border-color,box-shadow] duration-150 placeholder:text-text-muted hover:border-[var(--hair-strong)] focus:border-primary focus:shadow-[0_0_0_3px_color-mix(in_srgb,var(--color-primary)_22%,transparent)]"
        />
      </div>

      {/* Commands Grid */}
      {isLoading ? (
        <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
          {[0, 1, 2].map((i) => <div key={i} className="skeleton h-[150px] rounded-[var(--r-lg)]" />)}
        </div>
      ) : filteredCommands.length === 0 ? (
        <EmptyState
          icon={<Code2 className="h-5 w-5" />}
          title={searchQuery ? `No commands match “${searchQuery}”` : 'No commands saved yet'}
          description={searchQuery ? 'Try a different word from the name, command or description.' : 'Save the one-liners you retype: log tails, restarts, disk checks. Run them in any terminal tab.'}
          action={!searchQuery && <Button leftIcon={<Plus className="h-4 w-4" />} onClick={() => setIsAddModalOpen(true)}>Add your first command</Button>}
        />
      ) : (
        <DndContext sensors={sensors} collisionDetection={closestCenter} onDragStart={handleDragStart} onDragEnd={handleDragEnd}>
          <SortableContext items={searchQuery ? filteredCommands.map(c => c.id) : snippets.map(c => c.id)} strategy={rectSortingStrategy}>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {(searchQuery ? filteredCommands : snippets).map((cmd) => (
                <SortableCommandCard
                  key={cmd.id}
                  command={cmd}
                  onEdit={() => handleEdit(cmd)}
                  onDelete={() => handleDelete(cmd.id)}
                  onCopy={() => handleCopy(cmd.command)}
                  onRun={() => handleRunCommand(cmd.command)}
                  formatDate={formatDate}
                  isDraggable={!searchQuery}
                />
              ))}
            </div>
          </SortableContext>
          <DragOverlay>
            {activeCommand ? (
              <div className="opacity-90 shadow-2xl rotate-2 scale-105">
                <CommandCard
                  command={activeCommand}
                  onEdit={() => {}}
                  onDelete={() => {}}
                  onCopy={() => {}}
                  onRun={() => {}}
                  formatDate={formatDate}
                  isDraggable={false}
                />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      )}

      {/* Add/Edit Modal */}
      {isAddModalOpen && createPortal(
        <div className="fixed inset-0 z-[1000] bg-black/55 backdrop-blur-[3px] flex items-center justify-center p-4">
          <div className="animate-rise bg-[var(--panel)] border border-[var(--hair-strong)] rounded-[var(--r-xl)] shadow-pop w-full max-w-lg mx-4 overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <h2 className="text-lg font-semibold text-text-primary">
                {editingCommand ? 'Edit Command' : 'Add New Command'}
              </h2>
              <button
                onClick={() => { setIsAddModalOpen(false); setEditingCommand(null); }}
                className="p-1 rounded hover:bg-background-lighter text-text-muted hover:text-text-primary transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g., Git Status"
                  className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Command</label>
                <textarea
                  value={formData.command}
                  onChange={(e) => setFormData({ ...formData, command: e.target.value })}
                  placeholder="e.g., git status"
                  rows={3}
                  className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors font-mono text-sm resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-text-secondary mb-1.5">Description (optional)</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Brief description of what this command does"
                  className="w-full px-3 py-2.5 bg-background border border-border rounded-lg text-text-primary placeholder-text-muted focus:outline-none focus:border-primary transition-colors"
                />
              </div>
            </div>
            <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-border bg-background/50">
              <button
                onClick={() => { setIsAddModalOpen(false); setEditingCommand(null); }}
                className="px-4 py-2 text-sm text-text-secondary hover:text-text-primary transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={!formData.name || !formData.command}
                className="flex items-center gap-2 px-4 py-2 text-sm bg-primary text-background font-medium rounded-lg hover:bg-primary-dark transition-all disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Check className="w-4 h-4" />
                {editingCommand ? 'Save Changes' : 'Add Command'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

interface CommandCardProps {
  command: Snippet;
  onEdit: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onRun: () => void;
  formatDate: (timestamp: number) => string;
  isDraggable?: boolean;
  dragHandleProps?: React.HTMLAttributes<HTMLDivElement>;
}

const CommandCard: React.FC<CommandCardProps> = ({ command, onEdit, onDelete, onCopy, onRun, formatDate, isDraggable, dragHandleProps }) => {
  const [showCopied, setShowCopied] = useState(false);

  const handleCopy = () => {
    onCopy();
    setShowCopied(true);
    setTimeout(() => setShowCopied(false), 2000);
  };

  return (
    <div className="group panel p-4 transition-[border-color,transform] duration-200 ease-expo hover:-translate-y-px hover:border-[var(--hair-strong)]">
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          {isDraggable && dragHandleProps && (
            <div {...dragHandleProps} className="cursor-grab active:cursor-grabbing p-1 -ml-1 text-text-muted hover:text-text-secondary">
              <GripVertical className="w-4 h-4" />
            </div>
          )}
          <div className="flex-1 min-w-0">
            <h3 className="font-medium text-text-primary truncate">{command.name}</h3>
            {command.description && (
              <p className="text-xs text-text-muted mt-0.5 truncate">{command.description}</p>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
          <button
            onClick={onEdit}
            className="p-1.5 rounded-lg hover:bg-background-lighter text-text-muted hover:text-text-primary transition-colors"
            title="Edit"
          >
            <Edit2 className="w-3.5 h-3.5" />
          </button>
          <button
            onClick={onDelete}
            className="p-1.5 rounded-lg hover:bg-danger/10 text-text-muted hover:text-danger transition-colors"
            title="Delete"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="mb-3 rounded-[var(--r-md)] border border-[var(--hair)] bg-[var(--color-background)] p-3">
        <code className="line-clamp-2 break-all text-[13px] text-text-primary"><span className="mr-2 select-none text-primary">$</span>{command.command}</code>
      </div>

      <div className="flex items-center justify-between">
        <div className="flex items-center gap-1 text-xs text-text-muted">
          <Clock className="w-3 h-3" />
          {formatDate(command.createdAt)}
        </div>
        <div className="flex items-center gap-1">
          <button
            onClick={handleCopy}
            className="flex h-7 items-center gap-1.5 rounded-md px-2.5 text-xs text-text-secondary transition-colors hover:bg-[var(--wash)] hover:text-text-primary"
            title="Copy to clipboard"
          >
            {showCopied ? <Check className="w-3 h-3 text-success" /> : <Copy className="w-3 h-3" />}
            {showCopied ? 'Copied' : 'Copy'}
          </button>
          <button
            onClick={onRun}
            className="flex h-7 items-center gap-1.5 rounded-md bg-primary/15 px-2.5 text-xs font-medium text-primary transition-colors hover:bg-primary/25"
            title="Run in terminal"
          >
            <Terminal className="w-3 h-3" />
            Run
          </button>
        </div>
      </div>
    </div>
  );
};

const SortableCommandCard: React.FC<CommandCardProps> = (props) => {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ 
    id: props.command.id,
    transition: {
      duration: 250,
      easing: 'cubic-bezier(0.25, 1, 0.5, 1)',
    },
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition: transition || 'transform 250ms cubic-bezier(0.25, 1, 0.5, 1)',
    opacity: isDragging ? 0.4 : 1,
    scale: isDragging ? 0.98 : 1,
  };

  return (
    <div ref={setNodeRef} style={style}>
      <CommandCard {...props} dragHandleProps={props.isDraggable ? { ...attributes, ...listeners } : undefined} />
    </div>
  );
};
