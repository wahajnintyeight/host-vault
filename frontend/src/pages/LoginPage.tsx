import React from 'react';
import { LoginForm } from '../components/auth/LoginForm';
import { WindowControls } from '../components/layout/WindowControls';

/** Concentric dial rings with ticks: the vault door, drawn once, very quiet. */
const VaultDial: React.FC = () => (
  <svg className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2" width="980" height="980" viewBox="0 0 980 980" fill="none" aria-hidden>
    {[470, 380, 290, 200].map((r, i) => (
      <circle key={r} cx="490" cy="490" r={r} stroke="var(--color-border)" strokeOpacity={0.55 - i * 0.08} strokeWidth="1" />
    ))}
    {Array.from({ length: 72 }).map((_, i) => {
      const a = (i / 72) * Math.PI * 2;
      const long = i % 6 === 0;
      const r1 = 470, r2 = long ? 448 : 459;
      return (
        <line key={i} x1={490 + Math.cos(a) * r1} y1={490 + Math.sin(a) * r1} x2={490 + Math.cos(a) * r2} y2={490 + Math.sin(a) * r2}
          stroke="var(--color-border)" strokeOpacity={long ? 0.9 : 0.5} strokeWidth="1" />
      );
    })}
  </svg>
);

export const LoginPage: React.FC = () => (
  <div className="relative flex min-h-screen flex-col overflow-hidden bg-background">
    <VaultDial />
    <div className="no-drag relative z-10 flex justify-end p-2"><WindowControls /></div>
    <div className="relative z-10 flex flex-1 items-center justify-center p-4"><LoginForm /></div>
  </div>
);
