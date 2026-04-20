/** Types for the Fruit Ninja game (mobile & tablet) */

export interface Fruit {
  id: number;
  /** Emoji character representing the fruit */
  emoji: string;
  /** Points awarded for slicing this fruit */
  points: number;
  /** Current X position (px) */
  x: number;
  /** Current Y position (px) */
  y: number;
  /** Horizontal velocity (px/frame) */
  vx: number;
  /** Vertical velocity (px/frame) — negative = upward */
  vy: number;
  /** Visual radius (px) for drawing and hit detection */
  radius: number;
  /** Rotation angle (radians) */
  rotation: number;
  /** Rotation speed (radians/frame) */
  rotationSpeed: number;
  /** Whether this fruit has been sliced */
  sliced: boolean;
  /** Frame counter since spawn */
  age: number;
}

export interface SliceTrail {
  x: number;
  y: number;
  age: number;
}

export interface SliceParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: string;
  size: number;
  emoji?: string;
}

export interface FruitNinjaState {
  score: number;
  fruitsCut: number;
  elapsed: number;
  missedFruits: number;
  maxMissed: number;
  isGameOver: boolean;
  hasStarted: boolean;
}

/** Configurable constants for fruit spawn rate scaling */
export interface SpawnConfig {
  /** Base interval between spawns in ms */
  baseIntervalMs: number;
  /** Minimum interval floor in ms */
  minIntervalMs: number;
  /** Reduction in ms per second of game time (linear scaling) */
  reductionPerSecond: number;
  /** Max number of active (unsliced) fruits on screen before game over */
  maxFruitsOnScreen: number;
}
