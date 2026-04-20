import React from 'react';

interface LegendDotProps {
  colorClass: string;
  label: string;
}

export const LegendDot: React.FC<LegendDotProps> = ({ colorClass, label }) => {
  return (
    <div className="flex items-center gap-2">
      <div className={`w-2 h-2 rounded-full ${colorClass}`} />
      <span className="text-[9px] font-bold uppercase tracking-widest text-slate-500">{label}</span>
    </div>
  );
};
