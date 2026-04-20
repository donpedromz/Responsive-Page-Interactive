import React from 'react';

export const DeviceMockup: React.FC = () => {
  return (
    <div className="mt-8 p-8 bg-slate-800 rounded-3xl shadow-xl border border-slate-700">
      <div className="w-48 h-80 bg-slate-700 animate-pulse rounded-2xl flex items-center justify-center">
        <span className="text-slate-500">Mobile Viewport</span>
      </div>
    </div>
  );
};
