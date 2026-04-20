import React from 'react';

interface SectorBoxProps {
  sector: 1 | 2 | 3;
  time?: number;
  isActive: boolean;
  bestSector?: number;
  sessionBest?: number;
}

export const SectorBox: React.FC<SectorBoxProps> = ({ sector, time, isActive, bestSector, sessionBest }) => {
  const getSectorColor = () => {
    if (!time) return 'text-slate-500';
    if (sessionBest && time <= sessionBest) return 'text-violet-300 drop-shadow-[0_0_6px_rgba(196,181,253,0.7)]';
    if (bestSector && time <= bestSector) return 'text-emerald-300 drop-shadow-[0_0_6px_rgba(110,231,183,0.7)]';
    return 'text-amber-300';
  };

  return (
    <div
      className={`rounded-xl border p-2.5 transition-all duration-300 ${
        isActive
          ? 'border-yellow-300/55 bg-yellow-300/15 shadow-inner'
          : 'border-white/15 bg-black/35'
      }`}
    >
      <div className={`mb-1 text-[8px] font-bold uppercase tracking-widest ${isActive ? 'text-yellow-200' : 'text-slate-400'}`}>
        S{sector}{isActive ? ' ●' : ''}
      </div>
      <div className={`text-lg font-black tabular-nums leading-none ${getSectorColor()}`}>
        {time ? (time / 1000).toFixed(3) : '—.———'}
      </div>
    </div>
  );
};
