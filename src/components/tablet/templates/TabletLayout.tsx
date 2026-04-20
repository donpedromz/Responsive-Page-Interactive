import React from 'react';

interface TabletLayoutProps {
  children: React.ReactNode;
}

export const TabletLayout: React.FC<TabletLayoutProps> = ({ children }) => {
  return (
    <div className="flex flex-col items-center justify-center min-h-screen bg-slate-900 text-white p-8 text-center">
      {children}
    </div>
  );
};
