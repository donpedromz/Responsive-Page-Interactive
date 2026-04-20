import React from 'react';

interface KbdProps {
  children: React.ReactNode;
  active?: boolean;
}

export const Kbd: React.FC<KbdProps> = ({ children, active }) => {
  if (active) {
    return (
      <kbd className="w-10 h-10 flex items-center justify-center rounded-lg bg-white text-slate-950 font-black text-sm shadow-lg shadow-white/10">
        {children}
      </kbd>
    );
  }
  return (
    <kbd className="w-10 h-10 flex items-center justify-center rounded-lg bg-slate-800/80 text-slate-200 font-black text-sm border border-white/10">
      {children}
    </kbd>
  );
};
