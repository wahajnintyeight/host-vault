import React from 'react';
import type { SSHConnection } from '../../types';

/** Environment inferred from tags/name so risky hosts look different at a glance. */
export type HostEnv = 'prod' | 'staging' | 'dev' | 'none';

export const getHostEnv = (c: Pick<SSHConnection, 'tags' | 'name'>): HostEnv => {
  const hay = [...(c.tags || []), c.name].join(' ').toLowerCase();
  if (/\b(prod|production|live)\b/.test(hay)) return 'prod';
  if (/\b(stag|staging|uat|qa)\b/.test(hay)) return 'staging';
  if (/\b(dev|development|local|test)\b/.test(hay)) return 'dev';
  return 'none';
};

const envTone: Record<HostEnv, string> = {
  prod: 'var(--color-danger)',
  staging: 'var(--color-warning)',
  dev: 'var(--color-success)',
  none: 'var(--color-primary)',
};

export const envLabel: Record<HostEnv, string> = { prod: 'Production', staging: 'Staging', dev: 'Dev', none: '' };
export const envToneOf = (e: HostEnv) => envTone[e];

export const HostMonogram: React.FC<{ connection: SSHConnection; size?: number }> = ({ connection, size = 36 }) => {
  const env = getHostEnv(connection);
  const tone = envTone[env];
  const letter = (connection.name || connection.host || '?').trim().charAt(0).toUpperCase();
  return (
    <span
      className="flex flex-shrink-0 items-center justify-center rounded-[10px] border font-semibold tracking-tight"
      style={{
        width: size,
        height: size,
        fontSize: size * 0.4,
        color: tone,
        background: `color-mix(in srgb, ${tone} 13%, var(--color-background))`,
        borderColor: `color-mix(in srgb, ${tone} 32%, transparent)`,
      }}
      aria-hidden
    >
      {letter}
    </span>
  );
};
