import React from 'react';
import { LegendDot } from '../atoms/LegendDot';

export const Footer: React.FC = () => {
  return (
    <div className="w-full max-w-5xl flex flex-wrap items-center justify-between gap-3 px-5 py-3 rounded-xl bg-slate-900/40 border border-white/[0.04]">
      <div className="flex flex-wrap gap-5">
        <LegendDot colorClass="bg-purple-400 shadow-[0_0_6px_rgba(168,85,247,0.7)]" label="Session Best" />
        <LegendDot colorClass="bg-green-400 shadow-[0_0_6px_rgba(74,222,128,0.7)]" label="Personal Best" />
        <LegendDot colorClass="bg-yellow-400" label="No Improvement" />
      </div>
      <p className="text-[9px] text-slate-700 uppercase tracking-widest">Apex Circuit v2.0</p>
    </div>
  );
};
