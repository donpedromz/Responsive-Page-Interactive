import React from 'react';
import { Kbd } from '../atoms/Kbd';

export const ControlsGuide: React.FC = () => {
  return (
    <div className="flex flex-col items-center justify-center gap-6 sm:flex-row sm:gap-8">
      {/* WASD grid */}
      <div className="flex flex-col items-center gap-2">
        <div className="grid grid-cols-3 gap-1.5 place-items-center">
          <div />
          <Kbd active>W</Kbd>
          <div />
          <Kbd>A</Kbd>
          <Kbd>S</Kbd>
          <Kbd>D</Kbd>
        </div>
        <span className="text-[8px] text-slate-500 uppercase tracking-widest font-bold">Drive</span>
      </div>

      <div className="w-px h-14 bg-slate-800/60" />

      {/* Key legend */}
      <div className="flex flex-col gap-1.5 text-left">
        {[
          { key: 'W', action: 'Accelerate' },
          { key: 'S', action: 'Brake / Reverse' },
          { key: 'A / D', action: 'Steer' },
          { key: 'ESC', action: 'Pause menu' },
        ].map(({ key, action }) => (
          <div key={key} className="flex items-center gap-2.5">
            <kbd className="min-w-[42px] rounded border border-white/15 bg-slate-800/70 px-1.5 py-0.5 text-center text-[10px] font-bold text-slate-200">{key}</kbd>
            <span className="text-[11px] text-slate-300">{action}</span>
          </div>
        ))}
      </div>
    </div>
  );
};
