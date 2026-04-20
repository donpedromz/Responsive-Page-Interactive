import React, { type RefObject } from 'react';

interface GameCanvasProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
}

export const GameCanvas: React.FC<GameCanvasProps> = ({ canvasRef }) => {
  return (
    <div className="relative h-screen w-screen overflow-hidden bg-slate-950">
      <canvas
        ref={canvasRef}
        width={800}
        height={600}
        className="block h-full w-full cursor-none"
        aria-label="Racing game canvas"
      />
    </div>
  );
};
