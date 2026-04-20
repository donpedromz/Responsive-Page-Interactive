import React, { useRef } from 'react';
import { useFruitNinjaGame } from '../../../hooks/useFruitNinjaGame';
import type { SpawnConfig } from '../../../types/fruitNinja';
import { DEFAULT_SPAWN_CONFIG } from '../utils/gameConstants';
import { FullScreenCanvas } from '../atoms/FullScreenCanvas';

interface FruitNinjaGameProps {
  config?: Partial<SpawnConfig>;
}

/**
 * Fruit Ninja gameplay organism.
 * Combines the FullScreenCanvas atom with the useFruitNinjaGame hook logic.
 */
export const FruitNinjaGame: React.FC<FruitNinjaGameProps> = ({ config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const mergedConfig: SpawnConfig = { ...DEFAULT_SPAWN_CONFIG, ...config };

  useFruitNinjaGame(canvasRef, mergedConfig);

  return <FullScreenCanvas ref={canvasRef} id="fruit-ninja-canvas" />;
};
