import React from 'react';

interface TitleProps {
  children: React.ReactNode;
}

export const Title: React.FC<TitleProps> = ({ children }) => {
  return <h1 className="text-3xl font-bold mb-4">{children}</h1>;
};
