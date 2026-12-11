import React from 'react';
import { Header } from './Header';
import { Sidebar } from './Sidebar';
import { CommandPalette } from './CommandPalette';
import { ToastContainer } from '../ui/Toast';
import { useAppStore } from '../../store/appStore';
import { useLocation } from 'react-router-dom';
import { ROUTES } from '../../lib/constants';
import { TerminalDndProvider } from '../terminal/TerminalDndProvider';

export const MainLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { toastNotifications, removeToast } = useAppStore();
  const location = useLocation();
  const isTerminalPage = location.pathname === ROUTES.TERMINAL;

  return (
    <div className="flex h-screen overflow-hidden bg-background" style={{ '--wails-draggable': 'drag' } as React.CSSProperties}>
      <TerminalDndProvider>
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <Header />
          {/* The canvas floats inside the frame: sidebar and titlebar sit on the frame, content sits on the canvas */}
          <main
            className={`canvas mb-2 mr-2 min-h-0 flex-1 ${isTerminalPage ? 'overflow-hidden' : 'overflow-y-auto'}`}
            style={{ '--wails-draggable': 'no-drag' } as React.CSSProperties}
          >
            {isTerminalPage ? children : <div key={location.pathname} className="animate-fade-in-up mx-auto w-full max-w-[1280px] p-7">{children}</div>}
          </main>
        </div>
        <ToastContainer toasts={toastNotifications} onRemove={removeToast} />
        <CommandPalette />
      </TerminalDndProvider>
    </div>
  );
};
