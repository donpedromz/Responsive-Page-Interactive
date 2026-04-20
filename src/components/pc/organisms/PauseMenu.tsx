import React, { useEffect, useRef } from 'react';

interface PauseMenuProps {
  isOpen: boolean;
  onResume: () => void;
  onRestart: () => void;
}

export const PauseMenu: React.FC<PauseMenuProps> = ({ isOpen, onResume, onRestart }) => {
  const resumeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen) {
      resumeButtonRef.current?.focus();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="pause-menu-title"
        className="w-full max-w-md rounded-2xl border border-white/20 bg-slate-950/95 p-6 shadow-2xl"
      >
        <p className="text-[10px] uppercase tracking-[0.25em] text-slate-400">Menu</p>
        <h2 id="pause-menu-title" className="mt-2 text-3xl font-black tracking-tight text-white">
          Carrera en pausa
        </h2>
        <p className="mt-2 text-sm text-slate-300">
          Usa Esc para reanudar rapido o selecciona una accion.
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            ref={resumeButtonRef}
            type="button"
            onClick={onResume}
            className="cursor-pointer rounded-xl border border-emerald-400/45 bg-emerald-400/15 px-4 py-3 text-sm font-bold uppercase tracking-[0.14em] text-emerald-200 transition-colors duration-200 hover:bg-emerald-400/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-300"
          >
            Continuar
          </button>

          <button
            type="button"
            onClick={onRestart}
            className="cursor-pointer rounded-xl border border-red-400/40 bg-red-500/15 px-4 py-3 text-sm font-bold uppercase tracking-[0.14em] text-red-200 transition-colors duration-200 hover:bg-red-500/25 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-300"
          >
            Reiniciar carrera
          </button>
        </div>

        <p aria-live="polite" className="mt-5 text-xs text-slate-400">
          Consejo: mantente en la zona amarilla para preparar el cambio, evita entrar en rojo demasiado pronto.
        </p>
      </div>
    </div>
  );
};
