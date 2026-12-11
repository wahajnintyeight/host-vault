import React, { useState } from 'react';
import { Pencil, Trash2, Copy, Check, Star, Key, Lock, Play } from 'lucide-react';
import type { SSHConnection } from '../../types';
import { HostMonogram, getHostEnv, envLabel, envToneOf } from './HostMonogram';
import { cn } from '../../lib/utils';

interface ConnectionCardProps {
  connection: SSHConnection;
  onEdit: () => void;
  onDelete: () => void;
  onCopy: () => void;
  onConnect: () => void;
  onToggleFavorite: () => void;
  formatDate: (timestamp: string) => string;
  isSelected?: boolean;
  onSelect?: (connectionId: string, isMultiSelect: boolean) => void;
}

const IconBtn: React.FC<{ label: string; onClick: (e: React.MouseEvent) => void; tone?: string; children: React.ReactNode }> = ({ label, onClick, tone, children }) => (
  <button
    onClick={(e) => { e.stopPropagation(); onClick(e); }}
    title={label}
    aria-label={label}
    className={cn('flex h-7 w-7 items-center justify-center rounded-md text-text-muted transition-colors hover:bg-[var(--wash-strong)]', tone ?? 'hover:text-text-primary')}
  >
    {children}
  </button>
);

export const ConnectionCard: React.FC<ConnectionCardProps> = ({
  connection, onEdit, onDelete, onCopy, onConnect, onToggleFavorite, isSelected = false, onSelect,
}) => {
  const [copied, setCopied] = useState(false);
  const env = getHostEnv(connection);

  const handleCopy = () => {
    onCopy();
    setCopied(true);
    setTimeout(() => setCopied(false), 1800);
  };

  const handleClick = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    onSelect?.(connection.id, e.ctrlKey || e.metaKey);
  };

  const handleDouble = (e: React.MouseEvent) => {
    if ((e.target as HTMLElement).closest('button')) return;
    onConnect();
  };

  const track = (e: React.MouseEvent<HTMLElement>) => {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`);
  };

  return (
    <div
      className={cn(
        'connection-card spot group relative cursor-pointer rounded-[var(--r-lg)] border p-3.5 shadow-e1',
        'transition-[border-color,background-color,transform] duration-200 ease-expo hover:-translate-y-px',
        isSelected ? 'border-primary bg-primary/[0.07]' : 'border-[var(--hair)] bg-[var(--panel)]'
      )}
      onClick={handleClick}
      onDoubleClick={handleDouble}
      onMouseMove={track}
      title="Click to select, double-click to connect"
    >
      <div className="flex items-start gap-3">
        <HostMonogram connection={connection} size={38} />
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5">
            <h3 className="truncate text-sm font-medium text-text-primary">{connection.name}</h3>
            {connection.isFavorite && <Star className="h-3 w-3 flex-shrink-0 fill-warning text-warning" />}
          </div>
          <p className="truncate font-mono text-xs text-text-muted">
            {connection.username}@{connection.host}{connection.port !== 22 ? `:${connection.port}` : ''}
          </p>
        </div>
        {isSelected && (
          <span className="flex h-5 w-5 flex-shrink-0 items-center justify-center rounded-full bg-primary text-[color:var(--color-background)]">
            <Check size={12} strokeWidth={3} />
          </span>
        )}
      </div>

      <div className="mt-3 flex min-h-[22px] items-center gap-1.5 overflow-hidden">
        <span className="flex flex-shrink-0 items-center gap-1 rounded-md border border-[var(--hair)] bg-[var(--sink)] px-1.5 py-0.5 text-[11px] text-text-secondary">
          {connection.privateKeyEncrypted ? <Key className="h-3 w-3" /> : <Lock className="h-3 w-3" />}
          {connection.privateKeyEncrypted ? 'Key' : 'Password'}
        </span>
        {env !== 'none' && (
          <span
            className="flex-shrink-0 rounded-md px-1.5 py-0.5 text-[11px] font-medium"
            style={{ color: envToneOf(env), background: `color-mix(in srgb, ${envToneOf(env)} 14%, transparent)` }}
          >
            {envLabel[env]}
          </span>
        )}
        {connection.tags?.slice(0, 2).map((t) => (
          <span key={t} className="max-w-[88px] flex-shrink-0 truncate rounded-md border border-[var(--hair)] px-1.5 py-0.5 text-[11px] text-text-muted">{t}</span>
        ))}
        {(connection.tags?.length ?? 0) > 2 && <span className="flex-shrink-0 text-[11px] text-text-muted">+{connection.tags!.length - 2}</span>}
      </div>

      {/* Actions overlay the chip row on hover so the resting card stays calm and chips never truncate */}
      <div
        className="absolute bottom-2.5 right-2.5 flex translate-y-1 items-center gap-0.5 rounded-lg border border-[var(--hair-strong)] bg-[var(--raised)] p-0.5 opacity-0 shadow-e2 transition-all duration-200 ease-expo group-focus-within:translate-y-0 group-focus-within:opacity-100 group-hover:translate-y-0 group-hover:opacity-100"
      >
        <IconBtn label={connection.isFavorite ? 'Unpin' : 'Pin to dashboard'} onClick={onToggleFavorite} tone="hover:text-warning">
          <Star className={cn('h-3.5 w-3.5', connection.isFavorite && 'fill-current text-warning')} />
        </IconBtn>
        <IconBtn label="Copy ssh command" onClick={handleCopy}>
          {copied ? <Check className="h-3.5 w-3.5 text-success" /> : <Copy className="h-3.5 w-3.5" />}
        </IconBtn>
        <IconBtn label="Edit" onClick={onEdit}><Pencil className="h-3.5 w-3.5" /></IconBtn>
        <IconBtn label="Delete" onClick={onDelete} tone="hover:text-danger"><Trash2 className="h-3.5 w-3.5" /></IconBtn>
        <button
          onClick={(e) => { e.stopPropagation(); onConnect(); }}
          className="ml-0.5 flex h-7 items-center gap-1 rounded-md bg-primary px-2 text-xs font-medium text-[color:var(--color-background)] transition-colors hover:bg-primary-light"
        >
          <Play className="h-3 w-3 fill-current" /> Connect
        </button>
      </div>
    </div>
  );
};
