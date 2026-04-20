import React from 'react';
import type { Lap } from '../../../types/game';
import { formatTime } from '../utils/formatTime';

interface LapRowProps {
  lap: Lap;
  lapNumber: number;
  isBestLap?: boolean;
}

export const LapRow: React.FC<LapRowProps> = ({ lap, lapNumber, isBestLap }) => {
  return (
    <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className={`h-1.5 w-1.5 rounded-full transition-colors ${isBestLap ? 'bg-emerald-300 shadow-[0_0_8px_rgba(110,231,183,0.7)]' : 'bg-slate-500'}`} />
          <span className="text-[10px] font-bold uppercase tracking-[0.16em] text-slate-300">V{lapNumber}</span>
        </div>

        <span className={`text-base font-black tabular-nums tracking-tight ${isBestLap ? 'text-emerald-300' : 'text-slate-100'}`}>
          {formatTime(lap.total)}
        </span>
      </div>

      <div className="mt-1.5 grid grid-cols-3 gap-1 text-[10px] tabular-nums text-slate-300">
        <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5">S1 {(lap.sectors.s1 / 1000).toFixed(3)}</span>
        <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5">S2 {(lap.sectors.s2 / 1000).toFixed(3)}</span>
        <span className="rounded border border-white/10 bg-white/[0.03] px-1.5 py-0.5">S3 {(lap.sectors.s3 / 1000).toFixed(3)}</span>
      </div>
    </div>
  );
};
