import React from 'react';
import type { SectorTimes } from '../../../types/game';
import { SectorBox } from '../molecules/SectorBox';
import { formatTime } from '../utils/formatTime';

interface LiveTimingProps {
  currentDisplayTime: number;
  currentSector: 1 | 2 | 3;
  isGameRunning: boolean;
  sectorTimes: Partial<SectorTimes>;
  bestSectors: Partial<SectorTimes>;
  sessionBestSectors: Partial<SectorTimes>;
}

export const LiveTiming: React.FC<LiveTimingProps> = ({
  currentDisplayTime,
  currentSector,
  isGameRunning,
  sectorTimes,
  bestSectors,
  sessionBestSectors,
}) => {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-white/20 bg-black/45 p-4 backdrop-blur-lg">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-slate-400/5 via-transparent to-red-400/10" />

      <div className="relative">
        <div className="mb-3 flex items-center justify-between">
          <span className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-300">Crono en vivo</span>
          <div className="flex gap-1.5" aria-label="Sector actual">
            {[1, 2, 3].map(s => (
              <div
                key={s}
                className={`w-1.5 h-1.5 rounded-full transition-all duration-300 ${
                  currentSector === s && isGameRunning
                    ? 'bg-yellow-300 shadow-[0_0_8px_rgba(253,224,71,0.75)]'
                    : 'bg-slate-500/70'
                }`}
              />
            ))}
          </div>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-white/15 bg-black/35 p-3">
            <p className="text-[9px] uppercase tracking-[0.2em] text-slate-400">Tiempo vuelta</p>
            <div className="text-5xl font-black leading-none tracking-tight tabular-nums text-white">
            {formatTime(currentDisplayTime)}
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {([1, 2, 3] as const).map(s => (
              <SectorBox
                key={s}
                sector={s}
                time={sectorTimes[`s${s}` as keyof SectorTimes]}
                isActive={currentSector === s && isGameRunning}
                bestSector={bestSectors[`s${s}` as keyof SectorTimes]}
                sessionBest={sessionBestSectors[`s${s}` as keyof SectorTimes]}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
