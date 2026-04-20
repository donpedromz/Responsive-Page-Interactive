import React from 'react';

interface PCGameLayoutProps {
  gameCanvas: React.ReactNode;
  leftPanel: React.ReactNode;
  rightPanel: React.ReactNode;
  bottomHud: React.ReactNode;
  pauseMenu: React.ReactNode;
  hasStarted: boolean;
  isPaused: boolean;
}

export const PCGameLayout: React.FC<PCGameLayoutProps> = ({
  gameCanvas,
  leftPanel,
  rightPanel,
  bottomHud,
  pauseMenu,
  hasStarted,
  isPaused,
}) => {
  return (
    <div
      className="relative h-screen w-screen overflow-hidden bg-slate-950 text-white select-none"
      style={{ fontFamily: "'Fira Code', 'Courier New', monospace" }}
    >
      {gameCanvas}

      <div className="pointer-events-none absolute inset-0 z-20">
        <div className="pointer-events-auto absolute left-4 top-1/2 w-[min(90vw,22rem)] -translate-y-1/2 md:left-6">
          {leftPanel}
        </div>

        <div className="pointer-events-auto absolute right-4 top-4 w-[min(90vw,28rem)] md:right-6 md:top-6">
          {rightPanel}
        </div>

        <div className="absolute bottom-4 left-1/2 w-full max-w-[34rem] -translate-x-1/2 px-4 md:bottom-6 md:px-0">
          {bottomHud}
        </div>

        <div className="absolute left-4 top-4 rounded-xl border border-white/15 bg-black/45 px-3 py-2 backdrop-blur-sm md:left-6 md:top-6">
          <p className="text-[10px] uppercase tracking-[0.22em] text-slate-300">Cockpit HUD</p>
          <p className="mt-1 text-[11px] text-slate-400">
            ESC menu {isPaused ? 'activo' : 'listo'}
          </p>
          {!hasStarted && (
            <p className="mt-1 text-[10px] text-yellow-300/90">Pulsa W o Espacio para arrancar</p>
          )}
        </div>
      </div>

      {pauseMenu}
    </div>
  );
};
