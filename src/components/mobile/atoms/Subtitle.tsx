import React from 'react';

interface SubtitleProps {
  children: React.ReactNode;
}

export const Subtitle: React.FC<SubtitleProps> = ({ children }) => {
  return <p className="text-lg text-slate-400">{children}</p>;
};
