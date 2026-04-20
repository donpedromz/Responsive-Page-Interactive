import React from 'react';

interface BadgeProps {
  isRunning: boolean;
}

export const Badge: React.FC<BadgeProps> = ({ isRunning }) => {
  return (
    <div
      className={`px-3 py-1 rounded-full border text-[9px] font-bold tracking-[0.2em] transition-all duration-500 ${
        isRunning
          ? 'bg-red-600/15 border-red-600/30 text-red-400'
          : 'bg-slate-800/40 border-slate-700/40 text-slate-500'
      }`}
    >
      <span className={isRunning ? 'animate-pulse' : ''}>
        {isRunning ? '● LIVE SESSION' : '○ STANDBY'}
      </span>
    </div>
  );
};
