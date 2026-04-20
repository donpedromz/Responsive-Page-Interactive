import React from 'react';
import { Badge } from '../atoms/Badge';
import { LogoIcon } from '../atoms/LogoIcon';

interface HeaderProps {
  isGameRunning: boolean;
  lapCount: number;
}

export const Header: React.FC<HeaderProps> = ({ isGameRunning, lapCount }) => {
  return (
    <header className="w-full max-w-5xl flex items-center justify-between">
      <div className="flex items-center gap-3">
        <LogoIcon />
        <div className="leading-none">
          <p className="text-[11px] font-bold tracking-[0.25em] text-white">APEX CIRCUIT</p>
          <p className="text-[9px] text-slate-500 tracking-[0.18em] mt-0.5">PRECISION RACING SIMULATOR</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <Badge isRunning={isGameRunning} />
        <div className="text-[10px] text-slate-600 tracking-widest">
          LAP {lapCount}
        </div>
      </div>
    </header>
  );
};
