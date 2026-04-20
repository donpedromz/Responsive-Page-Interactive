import React from 'react';
import type { Lap } from '../../../types/game';
import { LapRow } from '../molecules/LapRow';

interface LapHistoryProps {
  laps: Lap[];
}

export const LapHistory: React.FC<LapHistoryProps> = ({ laps }) => {
  const fastestLap = laps.length > 0 ? Math.min(...laps.map((lap) => lap.total)) : null;

  return (
    <div className="rounded-2xl border border-white/20 bg-black/45 p-4 backdrop-blur-lg">
      <div className="mb-4 flex items-center gap-2">
        <span className="text-[10px] font-black uppercase tracking-[0.22em] text-slate-300">Vueltas piloto</span>
      </div>

      <div className="max-h-[58vh] space-y-2 overflow-auto pr-1">
        {laps.slice(-6).reverse().map((lap, i) => {
          const lapNumber = laps.length - i;

          return (
          <LapRow
            key={`${lapNumber}-${lap.total}`}
            lap={lap}
            lapNumber={lapNumber}
            isBestLap={fastestLap !== null && lap.total === fastestLap}
          />
          );
        })}

        {laps.length === 0 && (
          <div className="rounded-xl border border-dashed border-white/20 py-6 text-center">
            <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-slate-400">Sin datos de vueltas</p>
          </div>
        )}
      </div>
    </div>
  );
};
