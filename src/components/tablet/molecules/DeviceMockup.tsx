import React from 'react';

export const DeviceMockup: React.FC = () => {
  return (
    <div className="mt-8 p-12 bg-slate-800 rounded-2xl shadow-xl border border-slate-700">
      <div className="w-64 h-48 bg-slate-700 animate-pulse rounded-lg flex items-center justify-center">
        <span className="text-slate-500">Tablet Viewport</span>
      </div>
    </div>
  );
};
