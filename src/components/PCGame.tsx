import React, { useRef } from 'react';
import { useRacingGame } from '../hooks/useRacingGame';
import { GameCanvas } from './pc/organisms/GameCanvas';

const PCGame: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  useRacingGame(canvasRef);

  return (
    <GameCanvas canvasRef={canvasRef} />
  );
};

export default PCGame;
