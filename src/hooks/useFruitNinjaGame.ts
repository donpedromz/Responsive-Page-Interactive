import { useEffect, useRef, useCallback, useState, type RefObject } from 'react';
import type {
  Fruit,
  SliceTrail,
  SliceParticle,
  FruitNinjaState,
  SpawnConfig,
} from '../types/fruitNinja';

import {
  DEFAULT_SPAWN_CONFIG,
  FRUIT_POOL,
  GRAVITY,
  MAX_PARTICLES,
  MAX_TRAIL_AGE,
  SLICE_HIT_RADIUS,
} from '../components/shared/utils/gameConstants';

import {
  drawBackground,
  drawFruit,
  drawSlicedHalf,
  drawTrail,
  drawParticles,
  drawHUD,
  drawGameOver,
  drawStartScreen,
} from '../components/shared/utils/drawHelpers';

// ── Hook ────────────────────────────────────────────────────────────────────

export const useFruitNinjaGame = (
  canvasRef: RefObject<HTMLCanvasElement | null>,
  config: SpawnConfig = DEFAULT_SPAWN_CONFIG
) => {
  const [gameState, setGameState] = useState<FruitNinjaState>({
    score: 0,
    fruitsCut: 0,
    elapsed: 0,
    missedFruits: 0,
    maxMissed: config.maxFruitsOnScreen,
    isGameOver: false,
    hasStarted: false,
  });

  // Refs for game-loop-critical state
  const fruitsRef = useRef<Fruit[]>([]);
  const slicedFruitsRef = useRef<{ fruit: Fruit; sliceTime: number; vxL: number; vyL: number; vxR: number; vyR: number }[]>([]);
  const trailRef = useRef<SliceTrail[]>([]);
  const particlesRef = useRef<SliceParticle[]>([]);
  const stateRef = useRef<FruitNinjaState>(gameState);
  const nextIdRef = useRef(0);
  const gameStartTimeRef = useRef(0);
  const lastSpawnRef = useRef(0);
  const animFrameRef = useRef(0);
  const isTouchingRef = useRef(false);
  const lastTouchRef = useRef<{ x: number; y: number } | null>(null);

  // Keep stateRef in sync
  stateRef.current = gameState;

  const syncState = useCallback((patch: Partial<FruitNinjaState>) => {
    setGameState((prev) => {
      const next = { ...prev, ...patch };
      stateRef.current = next;
      return next;
    });
  }, []);

  const spawnFruit = useCallback((w: number, h: number) => {
    const template = FRUIT_POOL[Math.floor(Math.random() * FRUIT_POOL.length)];
    const side = Math.random(); // 0–1 to choose spawn edge
    const radius = Math.min(w, h) * 0.055 + Math.random() * 8;

    let x: number, y: number, vx: number, vy: number;

    if (side < 0.7) {
      // Bottom spawn — toss upward
      x = w * 0.15 + Math.random() * w * 0.7;
      y = h + radius;
      vx = (Math.random() - 0.5) * 4;
      vy = -(h * 0.018 + Math.random() * h * 0.012);
    } else if (side < 0.85) {
      // Left side
      x = -radius;
      y = h * 0.5 + Math.random() * h * 0.3;
      vx = 2.5 + Math.random() * 3;
      vy = -(h * 0.012 + Math.random() * h * 0.008);
    } else {
      // Right side
      x = w + radius;
      y = h * 0.5 + Math.random() * h * 0.3;
      vx = -(2.5 + Math.random() * 3);
      vy = -(h * 0.012 + Math.random() * h * 0.008);
    }

    const fruit: Fruit = {
      id: nextIdRef.current++,
      emoji: template.emoji,
      points: template.points,
      x,
      y,
      vx,
      vy,
      radius,
      rotation: Math.random() * Math.PI * 2,
      rotationSpeed: (Math.random() - 0.5) * 0.12,
      sliced: false,
      age: 0,
    };

    fruitsRef.current.push(fruit);
  }, []);

  const sliceFruit = useCallback((fruit: Fruit) => {
    if (fruit.sliced) return;
    fruit.sliced = true;

    const s = stateRef.current;
    syncState({
      score: s.score + fruit.points,
      fruitsCut: s.fruitsCut + 1,
    });

    // Spawn slice halves
    slicedFruitsRef.current.push({
      fruit: { ...fruit },
      sliceTime: Date.now(),
      vxL: fruit.vx - 2 - Math.random() * 2,
      vyL: fruit.vy - 1 - Math.random() * 2,
      vxR: fruit.vx + 2 + Math.random() * 2,
      vyR: fruit.vy - 1 - Math.random() * 2,
    });

    // Spawn juice particles
    const colors = ['#fbbf24', '#f472b6', '#a78bfa', '#34d399', '#fb923c'];
    for (let i = 0; i < 8; i++) {
      const angle = (Math.PI * 2 * i) / 8 + (Math.random() - 0.5) * 0.4;
      const speed = 2 + Math.random() * 4;
      particlesRef.current.push({
        x: fruit.x,
        y: fruit.y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 18 + Math.random() * 14,
        maxLife: 32,
        color: colors[Math.floor(Math.random() * colors.length)],
        size: 3 + Math.random() * 4,
      });
    }

    // Mini emoji particle
    particlesRef.current.push({
      x: fruit.x,
      y: fruit.y - 20,
      vx: 0,
      vy: -1.5,
      life: 35,
      maxLife: 35,
      color: '#fff',
      size: fruit.radius * 0.8,
      emoji: `+${fruit.points}`,
    });

    // Cap particles
    if (particlesRef.current.length > MAX_PARTICLES) {
      particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
    }
  }, [syncState]);

  const checkSlice = useCallback((x: number, y: number) => {
    fruitsRef.current.forEach((fruit) => {
      if (fruit.sliced) return;
      const dx = fruit.x - x;
      const dy = fruit.y - y;
      const dist = Math.sqrt(dx * dx + dy * dy);
      if (dist < fruit.radius + SLICE_HIT_RADIUS) {
        sliceFruit(fruit);
      }
    });
  }, [sliceFruit]);

  const startGame = useCallback(() => {
    const now = Date.now();
    fruitsRef.current = [];
    slicedFruitsRef.current = [];
    trailRef.current = [];
    particlesRef.current = [];
    nextIdRef.current = 0;
    gameStartTimeRef.current = now;
    lastSpawnRef.current = now;

    syncState({
      score: 0,
      fruitsCut: 0,
      elapsed: 0,
      missedFruits: 0,
      maxMissed: config.maxFruitsOnScreen,
      isGameOver: false,
      hasStarted: true,
    });
  }, [config.maxFruitsOnScreen, syncState]);

  // ── Touch / Pointer handlers ──────────────────────────────────────────────

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const getPos = (e: TouchEvent | PointerEvent): { x: number; y: number } => {
      const rect = canvas.getBoundingClientRect();
      const dpr = window.devicePixelRatio || 1;
      if ('touches' in e && e.touches.length > 0) {
        return {
          x: (e.touches[0].clientX - rect.left) * dpr,
          y: (e.touches[0].clientY - rect.top) * dpr,
        };
      }
      const pe = e as PointerEvent;
      return {
        x: (pe.clientX - rect.left) * dpr,
        y: (pe.clientY - rect.top) * dpr,
      };
    };

    const onStart = (e: TouchEvent | PointerEvent) => {
      e.preventDefault();
      const s = stateRef.current;

      if (!s.hasStarted || s.isGameOver) {
        startGame();
        return;
      }

      isTouchingRef.current = true;
      const pos = getPos(e);
      lastTouchRef.current = pos;
      trailRef.current = [{ x: pos.x, y: pos.y, age: 0 }];
      checkSlice(pos.x, pos.y);
    };

    const onMove = (e: TouchEvent | PointerEvent) => {
      e.preventDefault();
      if (!isTouchingRef.current || stateRef.current.isGameOver) return;

      const pos = getPos(e);
      trailRef.current.push({ x: pos.x, y: pos.y, age: 0 });
      if (trailRef.current.length > 20) {
        trailRef.current.splice(0, trailRef.current.length - 20);
      }
      lastTouchRef.current = pos;
      checkSlice(pos.x, pos.y);
    };

    const onEnd = (e: TouchEvent | PointerEvent) => {
      e.preventDefault();
      isTouchingRef.current = false;
      lastTouchRef.current = null;
    };

    canvas.addEventListener('touchstart', onStart, { passive: false });
    canvas.addEventListener('touchmove', onMove, { passive: false });
    canvas.addEventListener('touchend', onEnd, { passive: false });
    canvas.addEventListener('pointerdown', onStart);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onEnd);

    return () => {
      canvas.removeEventListener('touchstart', onStart);
      canvas.removeEventListener('touchmove', onMove);
      canvas.removeEventListener('touchend', onEnd);
      canvas.removeEventListener('pointerdown', onStart);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onEnd);
    };
  }, [canvasRef, checkSlice, startGame]);

  // ── Main Game Loop ────────────────────────────────────────────────────────

  useEffect(() => {
    const render = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (!canvas || !ctx) {
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      // Resize canvas to fill screen at device pixel ratio
      const dpr = window.devicePixelRatio || 1;
      const cssW = window.innerWidth;
      const cssH = window.innerHeight;
      if (canvas.width !== cssW * dpr || canvas.height !== cssH * dpr) {
        canvas.width = cssW * dpr;
        canvas.height = cssH * dpr;
        canvas.style.width = `${cssW}px`;
        canvas.style.height = `${cssH}px`;
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.clearRect(0, 0, w, h);

      const s = stateRef.current;

      // ── Pre-start screen ────────────────────────────────────────────────
      if (!s.hasStarted) {
        drawStartScreen(ctx, w, h);
        animFrameRef.current = requestAnimationFrame(render);
        return;
      }

      // ── Game logic update ───────────────────────────────────────────────
      if (!s.isGameOver) {
        const now = Date.now();
        const elapsed = now - gameStartTimeRef.current;
        const elapsedSec = elapsed / 1000;

        // Spawn fruits based on configurable linear ramp
        const currentInterval = Math.max(
          config.minIntervalMs,
          config.baseIntervalMs - config.reductionPerSecond * elapsedSec
        );

        if (now - lastSpawnRef.current > currentInterval) {
          spawnFruit(w, h);
          lastSpawnRef.current = now;
        }

        // Update fruit physics
        let missedThisFrame = 0;
        fruitsRef.current = fruitsRef.current.filter((fruit) => {
          fruit.x += fruit.vx;
          fruit.vy += GRAVITY;
          fruit.y += fruit.vy;
          fruit.rotation += fruit.rotationSpeed;
          fruit.age += 1;

          // Remove if fallen off screen bottom (with grace margin)
          if (fruit.y > h + fruit.radius * 3) {
            if (!fruit.sliced) {
              missedThisFrame += 1;
            }
            return false;
          }

          // Remove very old sliced fruits
          if (fruit.sliced && fruit.age > 60) return false;

          return true;
        });

        // Update sliced fruit halves
        slicedFruitsRef.current = slicedFruitsRef.current.filter((entry) => {
          const age = Date.now() - entry.sliceTime;
          if (age > 1200) return false;
          entry.vxL *= 0.98;
          entry.vyL += GRAVITY * 0.7;
          entry.vxR *= 0.98;
          entry.vyR += GRAVITY * 0.7;
          entry.fruit.x += (entry.vxL + entry.vxR) * 0.5;
          entry.fruit.y += (entry.vyL + entry.vyR) * 0.5;
          return true;
        });

        // Count active unsliced fruits currently visible on screen
        const activeFruits = fruitsRef.current.filter(
          (f) => !f.sliced && f.y < h && f.y > -f.radius * 2
        ).length;

        const newMissed = s.missedFruits + missedThisFrame;

        if (newMissed >= config.maxFruitsOnScreen) {
          syncState({ elapsed, missedFruits: newMissed, isGameOver: true });
        } else {
          // Only sync state periodically to avoid excessive re-renders
          if (missedThisFrame > 0 || Math.floor(elapsed / 100) !== Math.floor(s.elapsed / 100)) {
            syncState({ elapsed, missedFruits: newMissed });
          }
        }

        // Warn if approaching limit
        void activeFruits; // Used only for future visual warnings
      }

      // Update trail
      trailRef.current = trailRef.current
        .map((t) => ({ ...t, age: t.age + 1 }))
        .filter((t) => t.age < MAX_TRAIL_AGE);

      // Update particles
      particlesRef.current = particlesRef.current.filter((p) => {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.vx *= 0.97;
        p.life -= 1;
        return p.life > 0;
      });

      // ── Draw ──────────────────────────────────────────────────────────
      drawBackground(ctx, w, h);

      // Draw unsliced fruits
      fruitsRef.current.forEach((fruit) => {
        if (!fruit.sliced) drawFruit(ctx, fruit);
      });

      // Draw sliced halves
      slicedFruitsRef.current.forEach((entry) => {
        const age = Date.now() - entry.sliceTime;
        const alpha = Math.max(0, 1 - age / 1200);
        ctx.globalAlpha = alpha;
        drawSlicedHalf(
          ctx,
          entry.fruit.emoji,
          entry.fruit.x + entry.vxL * (age / 60),
          entry.fruit.y + entry.vyL * (age / 60),
          entry.fruit.radius,
          entry.fruit.rotation + age * 0.005,
          'left'
        );
        drawSlicedHalf(
          ctx,
          entry.fruit.emoji,
          entry.fruit.x + entry.vxR * (age / 60),
          entry.fruit.y + entry.vyR * (age / 60),
          entry.fruit.radius,
          entry.fruit.rotation - age * 0.005,
          'right'
        );
        ctx.globalAlpha = 1;
      });

      drawTrail(ctx, trailRef.current, MAX_TRAIL_AGE);
      drawParticles(ctx, particlesRef.current);
      drawHUD(ctx, w, h, s, dpr);

      if (s.isGameOver) {
        drawGameOver(ctx, w, h, s);
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    animFrameRef.current = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animFrameRef.current);
  }, [canvasRef, config, spawnFruit, syncState]);

  return {
    gameState,
    startGame,
  };
};
