import { useEffect, useRef, useState, useCallback, type RefObject } from 'react';
import type { Lap, SectorTimes } from '../types/game';
import type { CanvasParticle } from '../components/pc/utils/drawHelpers';
import { drawBackground, drawCanvasHUD, drawCar, drawMarkings, drawParticles, drawScenery } from '../components/pc/utils/drawHelpers';

const ACCELERATION = 0.07;
const BRAKING = 0.25;
const FRICTION = 0.988;
const MAX_SPEED = 10;
const STEER_SPEED = 0.045;
const UNDERSTEER_FACTOR = 0.005;
const INITIAL_CAR_STATE = { x: 410, y: 502, angle: 0, speed: 0 };
const MAX_PARTICLES = 220;
const TEAMS = [
  { name: 'RED BULL', primary: '#0f172a', secondary: '#facc15', accent: '#ef4444' },
  { name: 'FERRARI', primary: '#dc2626', secondary: '#f8fafc', accent: '#111827' },
  { name: 'MCLAREN', primary: '#f97316', secondary: '#111827', accent: '#38bdf8' },
  { name: 'WILLIAMS', primary: '#2563eb', secondary: '#f8fafc', accent: '#0f172a' },
] as const;

type Team = typeof TEAMS[number];
type DriveKey = 'w' | 'a' | 's' | 'd' | 'space' | 'c';

const DRIVE_KEY_DEFAULT_STATE: Record<DriveKey, boolean> = {
  w: false,
  a: false,
  s: false,
  d: false,
  space: false,
  c: false,
};

const clampNumber = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const getDriveKey = (key: string): DriveKey | null => {
  if (key === 'w' || key === 'W' || key === 'ArrowUp') return 'w';
  if (key === 'a' || key === 'A' || key === 'ArrowLeft') return 'a';
  if (key === 's' || key === 'S' || key === 'ArrowDown') return 's';
  if (key === 'd' || key === 'D' || key === 'ArrowRight') return 'd';
  if (key === ' ') return 'space';
  return null;
};

export const useRacingGame = (canvasRef: RefObject<HTMLCanvasElement | null>) => {
  const [laps, setLaps] = useState<Lap[]>([]);
  const [currentSector, setCurrentSector] = useState<1 | 2 | 3>(1);
  const [lapStartTime, setLapStartTime] = useState<number>(0);
  const [sectorTimes, setSectorTimes] = useState<Partial<SectorTimes>>({});
  const [bestSectors, setBestSectors] = useState<Partial<SectorTimes>>({});
  const [sessionBestSectors, setSessionBestSectors] = useState<Partial<SectorTimes>>({});
  const [currentDisplayTime, setCurrentDisplayTime] = useState<number>(0);
  const [isGameRunning, setIsGameRunning] = useState(false);
  const [hasStarted, setHasStarted] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [wrongWayStatus, setWrongWayStatus] = useState<0 | 2>(0);
  const [selectedTeamIndex, setSelectedTeamIndex] = useState(0);

  // Refs for timing-critical values (avoids stale closure bugs with React state)
  const currentSectorRef = useRef<1 | 2 | 3>(1);
  const lapStartTimeRef = useRef<number>(0);
  const sectorTimesRef = useRef<Partial<SectorTimes>>({});
  const bestSectorsRef = useRef<Partial<SectorTimes>>({});
  const sessionBestSectorsRef = useRef<Partial<SectorTimes>>({});
  const sectorCooldownRef = useRef<number>(0);
  const gameRunningRef = useRef(false);
  const gamePausedRef = useRef(false);

  const carRef = useRef({ ...INITIAL_CAR_STATE });
  const keys = useRef<Record<DriveKey, boolean>>({ ...DRIVE_KEY_DEFAULT_STATE });
  const lastSectorTimestamp = useRef<number>(0);
  const wrongWayFrames = useRef(0);
  const trackOuterPath = useRef<Path2D>(new Path2D());
  const trackInnerPath = useRef<Path2D>(new Path2D());
  const hudStateRef = useRef({
    laps: [] as Lap[],
    currentSector: 1 as 1 | 2 | 3,
    sectorTimes: {} as Partial<SectorTimes>,
    bestSectors: {} as Partial<SectorTimes>,
    sessionBestSectors: {} as Partial<SectorTimes>,
    currentDisplayTime: 0,
    isGameRunning: false,
    isPaused: false,
    hasStarted: false,
    wrongWayStatus: 0 as 0 | 2,
    selectedTeam: TEAMS[0] as Team,
  });
  const particlesRef = useRef<CanvasParticle[]>([]);
  const lastSafeCarRef = useRef({ ...INITIAL_CAR_STATE });
  const throttleRef = useRef(0);
  const collisionFlashRef = useRef(0);

  const clearControls = useCallback(() => {
    keys.current = { ...DRIVE_KEY_DEFAULT_STATE };
  }, []);

  const resetCar = useCallback(() => {
    const safeCar = { ...INITIAL_CAR_STATE };
    carRef.current = safeCar;
    lastSafeCarRef.current = safeCar;
  }, []);

  const startGame = useCallback(() => {
    if (hasStarted) return;

    const now = Date.now();
    resetCar();
    clearControls();
    setLaps([]);
    setCurrentSector(1);
    setSectorTimes({});
    setCurrentDisplayTime(0);
    setLapStartTime(now);
    lastSectorTimestamp.current = now;
    setIsPaused(false);
    setHasStarted(true);
    setIsGameRunning(true);
    // Sync refs immediately
    currentSectorRef.current = 1;
    lapStartTimeRef.current = now;
    sectorTimesRef.current = {};
    sectorCooldownRef.current = 0;
    gameRunningRef.current = true;
    gamePausedRef.current = false;
    particlesRef.current = [];
    throttleRef.current = 0;
    collisionFlashRef.current = 0;
  }, [clearControls, hasStarted, resetCar]);

  const pauseGame = useCallback(() => {
    if (!hasStarted || !isGameRunning) return;
    clearControls();
    setIsGameRunning(false);
    setIsPaused(true);
    gameRunningRef.current = false;
    gamePausedRef.current = true;
  }, [clearControls, hasStarted, isGameRunning]);

  const resumeGame = useCallback(() => {
    if (!hasStarted || isGameRunning) return;
    setIsPaused(false);
    setIsGameRunning(true);
    gameRunningRef.current = true;
    gamePausedRef.current = false;
  }, [hasStarted, isGameRunning]);

  const resetGame = useCallback(() => {
    clearControls();
    resetCar();
    setLaps([]);
    setCurrentSector(1);
    setLapStartTime(0);
    setSectorTimes({});
    setBestSectors({});
    setSessionBestSectors({});
    setCurrentDisplayTime(0);
    setIsGameRunning(false);
    setHasStarted(false);
    setIsPaused(false);
    setWrongWayStatus(0);
    // Reset all refs
    currentSectorRef.current = 1;
    lapStartTimeRef.current = 0;
    sectorTimesRef.current = {};
    bestSectorsRef.current = {};
    sessionBestSectorsRef.current = {};
    sectorCooldownRef.current = 0;
    gameRunningRef.current = false;
    gamePausedRef.current = false;
    wrongWayFrames.current = 0;
    lastSectorTimestamp.current = 0;
    particlesRef.current = [];
    throttleRef.current = 0;
    collisionFlashRef.current = 0;
  }, [clearControls, resetCar]);

  useEffect(() => {
    const outer = new Path2D();
    const inner = new Path2D();

    // Outer circuit
    outer.moveTo(110, 545);
    outer.lineTo(690, 545);
    outer.quadraticCurveTo(760, 545, 760, 475);
    outer.lineTo(760, 280);
    outer.quadraticCurveTo(760, 165, 700, 105);
    outer.quadraticCurveTo(650, 70, 580, 64);
    outer.quadraticCurveTo(520, 58, 470, 68);
    outer.quadraticCurveTo(410, 58, 340, 92);
    outer.lineTo(210, 92);
    outer.quadraticCurveTo(55, 92, 55, 245);
    outer.lineTo(55, 455);
    outer.quadraticCurveTo(55, 545, 110, 545);
    outer.closePath();

    // Inner cutout
    inner.moveTo(200, 468);
    inner.lineTo(595, 468);
    inner.quadraticCurveTo(670, 468, 680, 402);
    inner.lineTo(680, 290);
    inner.quadraticCurveTo(680, 210, 642, 165);
    inner.quadraticCurveTo(608, 138, 565, 132);
    inner.quadraticCurveTo(525, 126, 482, 136);
    inner.quadraticCurveTo(440, 136, 406, 160);
    inner.lineTo(238, 160);
    inner.quadraticCurveTo(154, 160, 146, 244);
    inner.lineTo(143, 413);
    inner.quadraticCurveTo(142, 462, 198, 468);
    inner.closePath();

    trackOuterPath.current = outer;
    trackInnerPath.current = inner;
  }, []);

  const isPointOnTrack = useCallback((x: number, y: number): boolean => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext('2d');
    if (!ctx) return true;

    const insideOuter = ctx.isPointInPath(trackOuterPath.current, x, y);
    const insideInner = ctx.isPointInPath(trackInnerPath.current, x, y);
    return insideOuter && !insideInner;
  }, [canvasRef]);

  const getCarCollisionPoints = useCallback((x: number, y: number, angle: number) => {
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);
    const basePoints = [
      { x: 20, y: 0 },
      { x: 12, y: -10 },
      { x: 12, y: 10 },
      { x: 0, y: -11 },
      { x: 0, y: 11 },
      { x: -10, y: -10 },
      { x: -10, y: 10 },
      { x: -18, y: 0 },
    ];

    return basePoints.map((point) => ({
      x: x + point.x * cos - point.y * sin,
      y: y + point.x * sin + point.y * cos,
    }));
  }, []);

  const hasTrackCollision = useCallback((x: number, y: number, angle: number): boolean => {
    if (!isPointOnTrack(x, y)) return true;
    const points = getCarCollisionPoints(x, y, angle);
    return points.some((point) => !isPointOnTrack(point.x, point.y));
  }, [getCarCollisionPoints, isPointOnTrack]);

  const spawnThrustParticles = useCallback((intensity: number) => {
    const car = carRef.current;
    if (intensity <= 0.08 || Math.abs(car.speed) < 1.6) return;

    const amount = 1 + Math.floor(intensity * 2);
    for (let i = 0; i < amount; i += 1) {
      const lateralJitter = (Math.random() - 0.5) * 6;
      const px = car.x - Math.cos(car.angle) * 16 + Math.sin(car.angle) * lateralJitter;
      const py = car.y - Math.sin(car.angle) * 16 - Math.cos(car.angle) * lateralJitter;
      const backSpeed = 0.8 + Math.random() * 1.2 + intensity * 1.2;

      particlesRef.current.push({
        x: px,
        y: py,
        vx: -Math.cos(car.angle) * backSpeed + (Math.random() - 0.5) * 0.7,
        vy: -Math.sin(car.angle) * backSpeed + (Math.random() - 0.5) * 0.7,
        life: 12 + Math.random() * 10,
        maxLife: 22,
        size: 1.3 + Math.random() * 1.6,
        hue: 192 + Math.random() * 16,
        type: 'thrust',
      });
    }

    if (particlesRef.current.length > MAX_PARTICLES) {
      particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
    }
  }, []);

  const spawnImpactParticles = useCallback((x: number, y: number, impactSpeed: number) => {
    const amount = clampNumber(Math.round(impactSpeed * 4), 8, 22);

    for (let i = 0; i < amount; i += 1) {
      const angle = (Math.PI * 2 * i) / amount + (Math.random() - 0.5) * 0.45;
      const speed = 0.8 + Math.random() * 2.2 + impactSpeed * 0.22;

      particlesRef.current.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 14 + Math.random() * 12,
        maxLife: 28,
        size: 1.6 + Math.random() * 2.4,
        hue: 14 + Math.random() * 24,
        type: 'impact',
      });
    }

    if (particlesRef.current.length > MAX_PARTICLES) {
      particlesRef.current.splice(0, particlesRef.current.length - MAX_PARTICLES);
    }
  }, []);

  const updateParticles = useCallback(() => {
    const particles = particlesRef.current;
    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const particle = particles[i];
      particle.x += particle.vx;
      particle.y += particle.vy;
      particle.vx *= particle.type === 'impact' ? 0.95 : 0.93;
      particle.vy *= particle.type === 'impact' ? 0.95 : 0.93;
      particle.life -= 1;

      if (particle.life <= 0) {
        particles.splice(i, 1);
      }
    }
  }, []);

  const checkWrongWay = useCallback((x: number, y: number, angle: number, speed: number) => {
    if (Math.abs(speed) < 1.2) return false;

    let normAngle = angle % (Math.PI * 2);
    if (normAngle < 0) normAngle += Math.PI * 2;

    // Normalize travel direction based on speed sign
    const travelAngle = speed > 0 ? normAngle : (normAngle + Math.PI) % (Math.PI * 2);

    if (y > 470) { // Bottom straight - Flow: Right (0)
      return (travelAngle > Math.PI * 0.6 && travelAngle < Math.PI * 1.4);
    }
    if (y < 135) { // Top straight - Flow: Left (PI)
      return (travelAngle < Math.PI * 0.4 || travelAngle > Math.PI * 1.6);
    }
    if (x > 700) { // Right side - Flow: Up (1.5PI)
      return (travelAngle > Math.PI * 0.1 && travelAngle < Math.PI * 0.9);
    }
    if (x < 115) { // Left side - Flow: Down (0.5PI)
      return (travelAngle > Math.PI * 1.1 && travelAngle < Math.PI * 1.9);
    }
    return false;
  }, []);

  const handleSectorCompletion = useCallback((sector: 1 | 2 | 3) => {
    const now = Date.now();
    const time = now - lastSectorTimestamp.current;
    lastSectorTimestamp.current = now;

    // Update refs synchronously (the source of truth for game logic)
    const key = `s${sector}` as keyof SectorTimes;
    sectorTimesRef.current = { ...sectorTimesRef.current, [key]: time };

    const prevSessionBest = sessionBestSectorsRef.current[key];
    if (!prevSessionBest || time < prevSessionBest) {
      sessionBestSectorsRef.current = { ...sessionBestSectorsRef.current, [key]: time };
    }
    const prevBest = bestSectorsRef.current[key];
    if (!prevBest || time < prevBest) {
      bestSectorsRef.current = { ...bestSectorsRef.current, [key]: time };
    }

    // Sync to React state for UI display
    setSectorTimes({ ...sectorTimesRef.current });
    setSessionBestSectors({ ...sessionBestSectorsRef.current });
    setBestSectors({ ...bestSectorsRef.current });

    // Set cooldown to prevent double-triggers (30 frames ≈ 0.5s)
    sectorCooldownRef.current = 30;

    if (sector === 3) {
      // Complete the lap — read from refs for accurate data
      const totalLapTime = now - lapStartTimeRef.current;
      const lapSectors = {
        s1: sectorTimesRef.current.s1 || 0,
        s2: sectorTimesRef.current.s2 || 0,
        s3: time,
      };
      setLaps(prev => [...prev, { total: totalLapTime, sectors: lapSectors }]);

      // Reset for next lap
      lapStartTimeRef.current = now;
      setLapStartTime(now);
      currentSectorRef.current = 1;
      setCurrentSector(1);
      sectorTimesRef.current = {};
      setSectorTimes({});
    } else {
      const next = (sector + 1) as 1 | 2 | 3;
      currentSectorRef.current = next;
      setCurrentSector(next);
    }
  }, []);

  const updateGame = useCallback(() => {
    if (!gameRunningRef.current || gamePausedRef.current) return;
    const car = carRef.current;

    if (hasTrackCollision(car.x, car.y, car.angle)) {
      car.x = lastSafeCarRef.current.x;
      car.y = lastSafeCarRef.current.y;
      car.angle = lastSafeCarRef.current.angle;
      car.speed = 0;
    }

    const isWrongWayNow = checkWrongWay(car.x, car.y, car.angle, car.speed);
    if (isWrongWayNow) {
      wrongWayFrames.current += 1;
    } else {
      wrongWayFrames.current = 0;
    }

    const newStatus: 0 | 2 = wrongWayFrames.current > 60 ? 2 : 0;
    setWrongWayStatus(prev => {
      if (prev !== newStatus) {
        hudStateRef.current.wrongWayStatus = newStatus;
        return newStatus;
      }
      return prev;
    });

    const throttlePressed = Boolean(keys.current.w || keys.current.space);
    const brakePressed = Boolean(keys.current.s);

    if (throttlePressed) car.speed += ACCELERATION;
    if (brakePressed) {
      if (car.speed > 0) car.speed -= BRAKING;
      else car.speed -= ACCELERATION / 2;
    }

    const steer = STEER_SPEED * (1 - Math.abs(car.speed) * UNDERSTEER_FACTOR);
    const effective = Math.max(0.01, steer) * (Math.min(Math.abs(car.speed), 2) / 2);
    if (keys.current.a) car.angle -= effective;
    if (keys.current.d) car.angle += effective;

    car.speed *= FRICTION;
    if (car.speed > MAX_SPEED) car.speed = MAX_SPEED;
    if (car.speed < -MAX_SPEED / 2) car.speed = -MAX_SPEED / 2;

    const throttleAmount = throttlePressed ? clampNumber(Math.abs(car.speed) / MAX_SPEED, 0.12, 1) : 0;
    throttleRef.current = throttleAmount;
    if (throttleAmount > 0) {
      spawnThrustParticles(throttleAmount);
    }

    const moveX = Math.cos(car.angle) * car.speed;
    const moveY = Math.sin(car.angle) * car.speed;
    const steps = Math.max(3, Math.ceil(Math.abs(car.speed) * 2.4));
    let resolvedX = car.x;
    let resolvedY = car.y;
    let hitBorder = false;

    for (let i = 1; i <= steps; i += 1) {
      const t = i / steps;
      const sampleX = car.x + moveX * t;
      const sampleY = car.y + moveY * t;

      if (hasTrackCollision(sampleX, sampleY, car.angle)) {
        hitBorder = true;
        break;
      }

      resolvedX = sampleX;
      resolvedY = sampleY;
    }

    if (hitBorder) {
      const impactSpeed = Math.max(0.5, Math.abs(car.speed));
      const impactX = resolvedX === car.x ? car.x + Math.cos(car.angle) * 10 : resolvedX;
      const impactY = resolvedY === car.y ? car.y + Math.sin(car.angle) * 10 : resolvedY;

      spawnImpactParticles(impactX, impactY, impactSpeed);
      collisionFlashRef.current = 1;

      car.x = lastSafeCarRef.current.x;
      car.y = lastSafeCarRef.current.y;
      car.angle = lastSafeCarRef.current.angle;
      car.speed = -Math.sign(car.speed || 1) * Math.min(1.45, impactSpeed * 0.32);

      if (impactSpeed < 1) {
        car.speed = 0;
      }
    } else {
      car.x = resolvedX;
      car.y = resolvedY;
      lastSafeCarRef.current = { ...car };
    }

    if (hasTrackCollision(car.x, car.y, car.angle)) {
      car.x = lastSafeCarRef.current.x;
      car.y = lastSafeCarRef.current.y;
      car.angle = lastSafeCarRef.current.angle;
      car.speed = 0;
    }

    // Sector detection — reads from REFS (synchronous, no stale closures)
    if (sectorCooldownRef.current > 0) {
      sectorCooldownRef.current -= 1;
    } else {
      const sector = currentSectorRef.current;
      if (sector === 1 && car.x < 520 && car.y < 130) {
        handleSectorCompletion(1);
      } else if (sector === 2 && car.x < 115 && car.y > 340) {
        handleSectorCompletion(2);
      } else if (sector === 3 && car.x > 380 && car.x < 465 && car.y > 475) {
        handleSectorCompletion(3);
      }
    }

    if (lapStartTimeRef.current > 0) {
      const displayTime = Date.now() - lapStartTimeRef.current;
      setCurrentDisplayTime(displayTime);
    }
  }, [
    handleSectorCompletion,
    hasTrackCollision,
    checkWrongWay,
    spawnImpactParticles,
    spawnThrustParticles,
  ]);

  useEffect(() => {
    hudStateRef.current = {
      laps,
      currentSector,
      sectorTimes,
      bestSectors,
      sessionBestSectors,
      currentDisplayTime,
      isGameRunning,
      isPaused,
      hasStarted,
      wrongWayStatus,
      selectedTeam: TEAMS[selectedTeamIndex],
    };
  }, [
    bestSectors,
    currentDisplayTime,
    currentSector,
    hasStarted,
    isGameRunning,
    isPaused,
    wrongWayStatus,
    selectedTeamIndex,
    laps,
    sectorTimes,
    sessionBestSectors,
  ]);

  useEffect(() => {
    const controlKeys = ['Escape', 'r', 'R', 'c', 'C'];

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key.toLowerCase() === 'c' && !isGameRunning) {
        setSelectedTeamIndex((prev) => (prev + 1) % TEAMS.length);
      }
      const driveKey = getDriveKey(e.key);
      const isControlKey = controlKeys.includes(e.key) || driveKey !== null;
      if (isControlKey) e.preventDefault();

      if (e.key === 'Escape') {
        if (!hasStarted) return;
        if (isPaused) {
          resumeGame();
        } else {
          pauseGame();
        }
        return;
      }

      if (isPaused) {
        if (e.key === 'r' || e.key === 'R') {
          resetGame();
        }
        return;
      }

      if (!hasStarted && (driveKey === 'w' || driveKey === 'space')) {
        startGame();
        keys.current[driveKey] = true;
        return;
      }

      if (!isGameRunning || !isControlKey) {
        return;
      }

      if (driveKey) {
        keys.current[driveKey] = true;
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const driveKey = getDriveKey(e.key);
      if (driveKey) {
        keys.current[driveKey] = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [hasStarted, isGameRunning, isPaused, pauseGame, resetGame, resumeGame, startGame]);

  useEffect(() => {
    let animationFrame: number;
    const render = () => {
      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx && canvas) {
        if (canvas.width !== window.innerWidth || canvas.height !== window.innerHeight) {
          canvas.width = window.innerWidth;
          canvas.height = window.innerHeight;
        }

        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Fill background with dark green
        ctx.fillStyle = '#0d3320';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        const cockpitRatio = canvas.width < 920 ? 0.38 : canvas.width < 1200 ? 0.34 : canvas.width < 1520 ? 0.31 : 0.28;
        const cockpitHeight = clampNumber(canvas.height * cockpitRatio, 160, 280);
        const trackViewportHeight = canvas.height - cockpitHeight;

        // Center and scale the 800x600 track inside the top viewport
        const scaleX = canvas.width / 800;
        const scaleY = trackViewportHeight / 600;
        const scale = Math.min(scaleX, scaleY) * 0.98;

        updateGame();
        updateParticles();
        throttleRef.current *= 0.9;
        if (throttleRef.current < 0.03) {
          throttleRef.current = 0;
        }
        collisionFlashRef.current = Math.max(0, collisionFlashRef.current - 0.04);

        ctx.save();
        ctx.beginPath();
        ctx.rect(0, 0, canvas.width, trackViewportHeight);
        ctx.clip();

        ctx.translate(canvas.width / 2, trackViewportHeight / 2);
        ctx.scale(scale, scale);
        ctx.translate(-400, -300);

        drawBackground(ctx, trackOuterPath.current, trackInnerPath.current);
        drawScenery(ctx);
        drawMarkings(ctx);
        drawParticles(ctx, particlesRef.current);
        drawCar(ctx, carRef.current, hudStateRef.current.selectedTeam);

        ctx.restore();

        const hudState = hudStateRef.current;
        drawCanvasHUD(ctx, {
          speed: carRef.current.speed,
          laps: hudState.laps,
          currentSector: hudState.currentSector,
          sectorTimes: hudState.sectorTimes,
          bestSectors: hudState.bestSectors,
          sessionBestSectors: hudState.sessionBestSectors,
          currentDisplayTime: hudState.currentDisplayTime,
          isGameRunning: hudState.isGameRunning,
          isPaused: hudState.isPaused,
          hasStarted: hudState.hasStarted,
          throttleAmount: throttleRef.current,
          collisionFlash: collisionFlashRef.current,
          wrongWayStatus: hudState.wrongWayStatus as 0 | 2,
          selectedTeam: hudState.selectedTeam,
          cockpitHeight,
        });
      }
      animationFrame = requestAnimationFrame(render);
    };
    render();

    return () => {
      cancelAnimationFrame(animationFrame);
    };
  }, [canvasRef, updateGame, updateParticles]);

  return {
    laps,
    currentSector,
    sectorTimes,
    bestSectors,
    sessionBestSectors,
    currentDisplayTime,
    isGameRunning,
    hasStarted,
    isPaused,
    startGame,
    pauseGame,
    resumeGame,
    resetGame,
    carRef,
  };
};
