import type { Lap, SectorTimes } from '../../../types/game';

export function drawBackground(ctx: CanvasRenderingContext2D, outer: Path2D, inner: Path2D) {
  const grass = ctx.createLinearGradient(0, 0, 0, 600);
  grass.addColorStop(0, '#0b2e19');
  grass.addColorStop(1, '#08201200');
  ctx.fillStyle = grass;
  ctx.fillRect(0, 0, 800, 600);
  ctx.fillStyle = '#0d3320';
  ctx.fillRect(0, 0, 800, 600);

  ctx.fillStyle = '#1a1a2c';
  ctx.fill(outer);

  const overlay = ctx.createRadialGradient(400, 310, 80, 400, 310, 480);
  overlay.addColorStop(0, 'rgba(40,40,70,0.18)');
  overlay.addColorStop(1, 'rgba(0,0,0,0.22)');
  ctx.fillStyle = overlay;
  ctx.fill(outer);

  ctx.fillStyle = '#0d3320';
  ctx.fill(inner);

  const innerOverlay = ctx.createRadialGradient(400, 310, 0, 400, 310, 280);
  innerOverlay.addColorStop(0, 'rgba(10,45,22,0.7)');
  innerOverlay.addColorStop(1, 'rgba(5,25,12,0.9)');
  ctx.fillStyle = innerOverlay;
  ctx.fill(inner);

  ctx.strokeStyle = 'rgba(255,255,255,0.13)';
  ctx.lineWidth = 2.5;
  ctx.stroke(outer);
  ctx.strokeStyle = 'rgba(255,255,255,0.10)';
  ctx.lineWidth = 2;
  ctx.stroke(inner);
}



export function drawMarkings(ctx: CanvasRenderingContext2D) {
  ctx.save();
  ctx.strokeStyle = 'rgba(255,255,255,0.07)';
  ctx.lineWidth = 2;
  ctx.setLineDash([18, 14]);

  const racingLine = new Path2D();
  racingLine.moveTo(155, 508);
  racingLine.lineTo(648, 508);
  racingLine.quadraticCurveTo(718, 508, 718, 450);
  racingLine.lineTo(718, 286);
  racingLine.quadraticCurveTo(718, 190, 668, 130);
  racingLine.quadraticCurveTo(620, 95, 572, 94);
  racingLine.quadraticCurveTo(520, 94, 474, 102);
  racingLine.quadraticCurveTo(426, 96, 364, 126);
  racingLine.lineTo(225, 126);
  racingLine.quadraticCurveTo(99, 126, 99, 248);
  racingLine.lineTo(99, 432);
  racingLine.quadraticCurveTo(99, 508, 155, 508);
  ctx.stroke(racingLine);
  ctx.setLineDash([]);
  ctx.restore();

  // S1 marker
  ctx.save();
  ctx.strokeStyle = 'rgba(59,130,246,0.55)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(502, 66);
  ctx.lineTo(502, 146);
  ctx.stroke();
  ctx.restore();

  // S2 marker
  ctx.save();
  ctx.strokeStyle = 'rgba(168,85,247,0.55)';
  ctx.lineWidth = 2.5;
  ctx.setLineDash([5, 5]);
  ctx.beginPath();
  ctx.moveTo(58, 360);
  ctx.lineTo(146, 374);
  ctx.stroke();
  ctx.restore();

  const sfX = 418;
  const sfTop = 470;
  const sfBot = 545;
  const blockH = (sfBot - sfTop) / 5;
  for (let row = 0; row < 5; row++) {
    for (let col = 0; col < 3; col++) {
      ctx.fillStyle = (row + col) % 2 === 0 ? 'rgba(255,255,255,0.88)' : 'rgba(0,0,0,0.85)';
      ctx.fillRect(sfX - 7 + col * 5, sfTop + row * blockH, 5, blockH);
    }
  }
  ctx.fillStyle = 'rgba(250,204,21,0.85)';
  ctx.font = 'bold 8px "Courier New",monospace';
  ctx.fillText('S/F', sfX - 11, sfTop - 4);

  const turnLabels = [
    { x: 690, y: 458, label: 'T1' },
    { x: 600, y: 94, label: 'T2' },
    { x: 140, y: 110, label: 'T3' },
    { x: 96, y: 462, label: 'T4' },
  ];
  ctx.fillStyle = 'rgba(255,255,255,0.25)';
  ctx.font = 'bold 11px "Fira Code",monospace';
  turnLabels.forEach(({ x, y, label }) => ctx.fillText(label, x, y));
}

export function drawScenery(ctx: CanvasRenderingContext2D) {
  const drawTree = (x: number, y: number, scale = 1) => {
    const trunkW = 5 * scale;
    const trunkH = 13 * scale;
    ctx.fillStyle = '#6b3f1d';
    ctx.fillRect(x - trunkW / 2, y - trunkH / 2, trunkW, trunkH);

    const foliage = [
      { dx: 0, dy: -12, r: 11 },
      { dx: -8, dy: -6, r: 9 },
      { dx: 8, dy: -6, r: 9 },
    ];
    foliage.forEach(({ dx, dy, r }) => {
      ctx.fillStyle = '#1f7a3b';
      ctx.beginPath();
      ctx.arc(x + dx * scale, y + dy * scale, r * scale, 0, Math.PI * 2);
      ctx.fill();
    });
  };

  const drawBush = (x: number, y: number, scale = 1) => {
    ctx.fillStyle = '#2f8a45';
    ctx.beginPath();
    ctx.arc(x, y, 7 * scale, 0, Math.PI * 2);
    ctx.arc(x + 8 * scale, y + 1, 6.5 * scale, 0, Math.PI * 2);
    ctx.arc(x - 8 * scale, y + 1, 6.5 * scale, 0, Math.PI * 2);
    ctx.fill();
  };

  const drawFlag = (x: number, y: number, color: string) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.strokeStyle = '#94a3b8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, -25);
    ctx.stroke();

    const wave = Math.sin(Date.now() / 200 + x) * 3;
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(0, -25);
    ctx.quadraticCurveTo(8, -25 + wave, 18, -22);
    ctx.lineTo(18, -12);
    ctx.quadraticCurveTo(8, -15 + wave, 0, -15);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  // Grandstand
  const drawGrandstand = (x: number, y: number, w: number, h: number, angle = 0) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = 'rgba(30, 41, 59, 0.95)';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.strokeRect(0, 0, w, h);

    ctx.strokeStyle = 'rgba(255,255,255,0.08)';
    for (let i = 1; i < 5; i++) {
      ctx.beginPath();
      ctx.moveTo(0, (h / 5) * i);
      ctx.lineTo(w, (h / 5) * i);
      ctx.stroke();
    }

    ctx.fillStyle = 'rgba(71, 85, 105, 0.9)';
    ctx.beginPath();
    ctx.moveTo(-5, 0);
    ctx.lineTo(w + 5, 0);
    ctx.lineTo(w + 10, -8);
    ctx.lineTo(-10, -8);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  drawGrandstand(332, 558, 322, 32);

  const trees = [
    [35, 56, 1],
    [84, 52, 0.9],
    [760, 70, 1],
    [734, 40, 0.85],
    [52, 528, 1],
    [90, 558, 0.9],
    [748, 548, 1],
    [706, 565, 0.92],
    [404, 34, 1],
    [396, 568, 0.95],
  ] as const;
  trees.forEach(([x, y, scale]) => drawTree(x, y, scale));

  const bushes = [
    [270, 54, 1],
    [302, 58, 1],
    [520, 48, 1],
    [550, 46, 0.95],
    [244, 560, 1],
    [278, 564, 0.95],
    [532, 564, 1],
    [566, 560, 0.95],
  ] as const;
  bushes.forEach(([x, y, scale]) => drawBush(x, y, scale));

  drawFlag(786, 520, '#ef4444');
  drawFlag(40, 108, '#3b82f6');
  drawFlag(744, 108, '#ffffff');
  drawFlag(38, 462, '#10b981');
}

export function drawCar(
  ctx: CanvasRenderingContext2D,
  car: { x: number; y: number; angle: number; speed: number },
  team?: { primary: string; secondary: string; accent: string }
) {
  const colors = team || { primary: '#dc2626', secondary: '#111827', accent: '#facc15' };

  if (Math.abs(car.speed) > 4.2) {
    const t = Math.min((Math.abs(car.speed) - 4.2) / 3.8, 1);
    ctx.save();
    ctx.translate(car.x, car.y);
    ctx.rotate(car.angle);
    ctx.strokeStyle = `rgba(255,100,0,${0.35 * t})`;
    ctx.lineWidth = 1.5;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-18, i * 3.5);
      ctx.lineTo(-18 - 28 * t, i * 3.5);
      ctx.stroke();
    }
    ctx.restore();
  }

  ctx.save();
  ctx.translate(car.x, car.y);
  ctx.rotate(car.angle);

  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 10;
  ctx.shadowOffsetX = 3;
  ctx.shadowOffsetY = 3;

  // Rear Wing
  ctx.fillStyle = colors.accent;
  ctx.fillRect(-22, -10, 5, 20);
  ctx.fillRect(-27, -8, 14, 3);
  ctx.fillRect(-27, 5, 14, 3);

  // Main Body
  ctx.fillStyle = colors.primary;
  ctx.beginPath();
  ctx.moveTo(-16, -7);
  ctx.lineTo(11, -5);
  ctx.lineTo(15, -2);
  ctx.lineTo(15, 2);
  ctx.lineTo(11, 5);
  ctx.lineTo(-16, 7);
  ctx.closePath();
  ctx.fill();

  // Side Pods
  ctx.fillStyle = colors.secondary;
  ctx.fillRect(-9, -9, 14, 4);
  ctx.fillRect(-9, 5, 14, 4);

  // Nose
  ctx.fillStyle = colors.secondary;
  ctx.beginPath();
  ctx.moveTo(15, -2);
  ctx.lineTo(21, -9);
  ctx.lineTo(21, 9);
  ctx.lineTo(15, 2);
  ctx.closePath();
  ctx.fill();

  ctx.shadowColor = 'transparent';
  ctx.shadowBlur = 0;

  // Cockpit
  ctx.fillStyle = '#0f172a';
  ctx.beginPath();
  ctx.ellipse(1, 0, 7, 4, 0, 0, Math.PI * 2);
  ctx.fill();

  // Wheels
  ctx.fillStyle = '#0f172a';
  ctx.beginPath(); ctx.arc(8, -10, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, 10, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, -10, 4, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, 10, 4, 0, Math.PI * 2); ctx.fill();

  ctx.fillStyle = '#475569';
  ctx.beginPath(); ctx.arc(8, -10, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(8, 10, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, -10, 2, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(-8, 10, 2, 0, Math.PI * 2); ctx.fill();

  ctx.restore();
}

type SectorKey = keyof SectorTimes;

interface CanvasHudState {
  speed: number;
  laps: Lap[];
  currentSector: 1 | 2 | 3;
  sectorTimes: Partial<SectorTimes>;
  bestSectors: Partial<SectorTimes>;
  sessionBestSectors: Partial<SectorTimes>;
  currentDisplayTime: number;
  isGameRunning: boolean;
  isPaused: boolean;
  hasStarted: boolean;
  throttleAmount: number;
  collisionFlash: number;
  wrongWayStatus: 0 | 2;
  selectedTeam?: { name: string; primary: string; secondary: string; accent: string };
  cockpitHeight: number;
}

const FORWARD_BANDS = [
  { gear: '1', min: 0, max: 55 },
  { gear: '2', min: 55, max: 105 },
  { gear: '3', min: 105, max: 155 },
  { gear: '4', min: 155, max: 205 },
  { gear: '5', min: 205, max: 255 },
  { gear: '6', min: 255, max: 320 },
] as const;

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));

const formatTime = (ms: number) => {
  const m = Math.floor(ms / 60000);
  const s = Math.floor((ms % 60000) / 1000);
  const cs = Math.floor((ms % 1000) / 10);
  return `${m}:${s.toString().padStart(2, '0')}.${cs.toString().padStart(2, '0')}`;
};

const getTelemetry = (speed: number) => {
  const kmh = Math.max(0, Math.round(Math.abs(speed) * 40));

  if (speed < -0.2) {
    const shiftProgress = clamp(kmh / 70, 0, 1);
    return {
      kmh,
      gear: 'R',
      shiftProgress,
      nextShiftAt: 70,
      nextShiftIn: Math.max(0, 70 - kmh),
      gearIndex: 0,
    };
  }

  if (kmh < 6) {
    return {
      kmh,
      gear: 'N',
      shiftProgress: 0,
      nextShiftAt: 55,
      nextShiftIn: 55,
      gearIndex: 1,
    };
  }

  const selectedBand = FORWARD_BANDS.find((band) => kmh >= band.min && kmh < band.max) ?? FORWARD_BANDS[FORWARD_BANDS.length - 1];
  const span = Math.max(1, selectedBand.max - selectedBand.min);
  const shiftProgress = clamp((kmh - selectedBand.min) / span, 0, 1);

  return {
    kmh,
    gear: selectedBand.gear,
    shiftProgress,
    nextShiftAt: selectedBand.max,
    nextShiftIn: selectedBand.gear === '6' ? null : Math.max(0, selectedBand.max - kmh),
    gearIndex: Number(selectedBand.gear) + 1,
  };
};

const getSectorColor = (time?: number, best?: number, sessionBest?: number) => {
  if (!time) return '#94a3b8';
  if (sessionBest && time <= sessionBest) return '#c4b5fd';
  if (best && time <= best) return '#6ee7b7';
  return '#facc15';
};

const drawPanel = (ctx: CanvasRenderingContext2D, x: number, y: number, width: number, height: number, radius = 16) => {
  ctx.fillStyle = 'rgba(2, 6, 23, 0.58)';
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.18)';
  ctx.lineWidth = 1;
  ctx.stroke();
};

const drawTrackedText = (
  ctx: CanvasRenderingContext2D,
  text: string,
  x: number,
  y: number,
  tracking = 0
) => {
  if (tracking === 0 || text.length <= 1) {
    ctx.fillText(text, x, y);
    return;
  }

  const chars = Array.from(text);
  const widths = chars.map((char) => ctx.measureText(char).width);
  const totalWidth = widths.reduce((sum, width) => sum + width, 0) + tracking * (chars.length - 1);

  let startX = x;
  if (ctx.textAlign === 'center') {
    startX = x - totalWidth / 2;
  } else if (ctx.textAlign === 'right' || ctx.textAlign === 'end') {
    startX = x - totalWidth;
  }

  let cursorX = startX;
  chars.forEach((char, index) => {
    ctx.fillText(char, cursorX, y);
    cursorX += widths[index] + tracking;
  });
};

interface CockpitLayout {
  top: number;
  height: number;
  leftX: number;
  leftW: number;
  rightX: number;
  rightW: number;
  centerX: number;
  centerW: number;
}

const getCockpitLayout = (width: number, height: number, cockpitHeight: number): CockpitLayout => {
  const top = height - cockpitHeight;
  const compact = width < 1360;
  const paddingX = clamp(width * 0.012, 14, 30);
  const sideGap = clamp(width * 0.01, 10, 18);
  const rawSideW = compact ? clamp(width * 0.25, 200, 300) : clamp(width * 0.23, 220, 330);

  let leftW = rawSideW;
  let rightW = rawSideW;
  const minCenter = compact ? 248 : 318;

  let centerW = width - (paddingX * 2 + sideGap * 2 + leftW + rightW);
  if (centerW < minCenter) {
    const reduction = (minCenter - centerW) / 2;
    leftW = Math.max(175, leftW - reduction);
    rightW = Math.max(175, rightW - reduction);
    centerW = width - (paddingX * 2 + sideGap * 2 + leftW + rightW);
  }

  const leftX = paddingX;
  const rightX = width - paddingX - rightW;
  const centerStart = leftX + leftW + sideGap;
  const centerEnd = rightX - sideGap;

  return {
    top,
    height: cockpitHeight,
    leftX,
    leftW,
    rightX,
    rightW,
    centerX: (centerStart + centerEnd) / 2,
    centerW: Math.max(180, centerEnd - centerStart),
  };
};

const drawCockpitShell = (ctx: CanvasRenderingContext2D, width: number, height: number, cockpitHeight: number) => {
  const top = height - cockpitHeight;
  const shellGradient = ctx.createLinearGradient(0, top, 0, height);
  shellGradient.addColorStop(0, 'rgba(2, 6, 23, 0.74)');
  shellGradient.addColorStop(0.35, 'rgba(2, 6, 23, 0.9)');
  shellGradient.addColorStop(1, 'rgba(0, 0, 0, 0.98)');

  ctx.fillStyle = shellGradient;
  ctx.fillRect(0, top, width, cockpitHeight);

  ctx.fillStyle = 'rgba(255,255,255,0.1)';
  ctx.fillRect(0, top, width, 1.8);

  ctx.strokeStyle = 'rgba(148, 163, 184, 0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(width * 0.25, top + 12);
  ctx.lineTo(width * 0.25, height - 14);
  ctx.moveTo(width * 0.75, top + 12);
  ctx.lineTo(width * 0.75, height - 14);
  ctx.stroke();
};

const drawLeftLapPanel = (
  ctx: CanvasRenderingContext2D,
  laps: Lap[],
  layout: CockpitLayout
) => {
  const panelWidth = layout.leftW;
  const panelHeight = Math.max(112, layout.height - 22);
  const x = layout.leftX;
  const y = layout.top + 11;

  drawPanel(ctx, x, y, panelWidth, panelHeight);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 12px "Fira Code", "Courier New", monospace';
  ctx.fillText('HISTORIAL VUELTAS', x + 16, y + 26);

  const entries = laps.slice(-6).reverse();

  if (entries.length === 0) {
    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 14px "Fira Code", "Courier New", monospace';
    ctx.fillText('Sin vueltas registradas', x + 16, y + 66);
    return;
  }

  const fastest = Math.min(...laps.map((lap) => lap.total));
  const rowHeight = clamp((panelHeight - 50) / 6, 24, 34);

  entries.forEach((lap, index) => {
    const rowY = y + 40 + index * rowHeight;
    const lapNumber = laps.length - index;
    const isBest = lap.total === fastest;

    ctx.fillStyle = isBest ? 'rgba(139, 92, 246, 0.24)' : 'rgba(15,23,42,0.62)';
    ctx.beginPath();
    ctx.roundRect(x + 10, rowY - 15, panelWidth - 20, rowHeight - 4, 8);
    ctx.fill();

    ctx.fillStyle = isBest ? '#c4b5fd' : '#e2e8f0';
    ctx.font = '700 10px "Fira Code", "Courier New", monospace';
    ctx.fillText(`V${lapNumber}`, x + 20, rowY);

    ctx.fillStyle = isBest ? '#e9d5ff' : '#f8fafc';
    ctx.font = '700 11px "Fira Code", "Courier New", monospace';
    ctx.fillText(formatTime(lap.total), x + 68, rowY);

    ctx.fillStyle = '#94a3b8';
    ctx.font = '500 9px "Fira Code", "Courier New", monospace';
    ctx.fillText(
      `S1 ${(lap.sectors.s1 / 1000).toFixed(3)}  S2 ${(lap.sectors.s2 / 1000).toFixed(3)}  S3 ${(lap.sectors.s3 / 1000).toFixed(3)}`,
      x + 68,
      rowY + 10
    );
  });
};

const drawRightTimingPanel = (
  ctx: CanvasRenderingContext2D,
  layout: CockpitLayout,
  currentDisplayTime: number,
  currentSector: 1 | 2 | 3,
  isGameRunning: boolean,
  isPaused: boolean,
  sectorTimes: Partial<SectorTimes>,
  bestSectors: Partial<SectorTimes>,
  sessionBestSectors: Partial<SectorTimes>
) => {
  const panelWidth = layout.rightW;
  const panelHeight = Math.max(112, layout.height - 22);
  const x = layout.rightX;
  const y = layout.top + 11;

  drawPanel(ctx, x, y, panelWidth, panelHeight);

  ctx.fillStyle = '#e2e8f0';
  ctx.font = '700 12px "Fira Code", "Courier New", monospace';
  ctx.fillText('CRONO DE VUELTA', x + 16, y + 26);

  const timerFontSize = clamp(panelHeight * 0.22, 22, 34);
  const timerY = y + clamp(panelHeight * 0.43, 52, 76);
  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${Math.round(timerFontSize)}px "Fira Code", "Courier New", monospace`;
  ctx.fillText(formatTime(currentDisplayTime), x + 16, timerY);

  const boxH = clamp(panelHeight * 0.39, 54, 70);
  const boxY = y + panelHeight - boxH - 8;
  const gap = 8;
  const boxWidth = (panelWidth - 32 - gap * 2) / 3;

  ([1, 2, 3] as const).forEach((sector, idx) => {
    const boxX = x + 16 + idx * (boxWidth + gap);
    const key = `s${sector}` as SectorKey;
    const sectorTime = sectorTimes[key];
    const active = sector === currentSector && isGameRunning && !isPaused;
    const timeColor = getSectorColor(sectorTime, bestSectors[key], sessionBestSectors[key]);

    ctx.fillStyle = active ? 'rgba(250,204,21,0.17)' : 'rgba(15,23,42,0.62)';
    ctx.beginPath();
    ctx.roundRect(boxX, boxY, boxWidth, boxH, 10);
    ctx.fill();

    ctx.strokeStyle = active ? 'rgba(250,204,21,0.7)' : 'rgba(255,255,255,0.13)';
    ctx.lineWidth = 1;
    ctx.stroke();

    ctx.fillStyle = active ? '#fde68a' : '#cbd5e1';
    ctx.font = '700 11px "Fira Code", "Courier New", monospace';
    ctx.fillText(`S${sector}`, boxX + 10, boxY + 20);

    ctx.fillStyle = timeColor;
    ctx.font = `700 ${Math.round(clamp(boxH * 0.24, 13, 16))}px "Fira Code", "Courier New", monospace`;
    ctx.fillText(sectorTime ? (sectorTime / 1000).toFixed(3) : '--.---', boxX + 10, boxY + boxH - 17);
  });
};

const drawBottomSpeedometer = (
  ctx: CanvasRenderingContext2D,
  layout: CockpitLayout,
  speed: number,
  throttleAmount: number,
  collisionFlash: number
) => {
  const telemetry = getTelemetry(speed);
  const radius = clamp(Math.min(layout.height * 0.32, layout.centerW * 0.2), 48, 74);
  const cx = layout.centerX;
  const cy = layout.top + layout.height * 0.48;

  if (throttleAmount > 0.05) {
    ctx.strokeStyle = `rgba(56, 189, 248, ${0.16 + throttleAmount * 0.3})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 8, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
  }

  if (collisionFlash > 0.03) {
    ctx.strokeStyle = `rgba(248, 113, 113, ${Math.min(0.9, collisionFlash)})`;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 12, Math.PI * 1.1, Math.PI * 1.9);
    ctx.stroke();
  }

  ctx.fillStyle = 'rgba(0,0,0,0.88)';
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.24)';
  ctx.lineWidth = 1.8;
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${Math.round(radius * 0.66)}px "Fira Code", "Courier New", monospace`;
  ctx.textAlign = 'center';
  ctx.fillText(`${telemetry.kmh}`, cx, cy + radius * 0.14);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 10px "Fira Code", "Courier New", monospace';
  ctx.fillText('KM/H', cx, cy + radius * 0.4);

  const gearBoxW = Math.round(radius * 0.58);
  const gearBoxH = Math.round(radius * 0.62);
  const gearX = cx + radius * 0.58;
  const gearY = cy - gearBoxH * 0.5;

  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.beginPath();
  ctx.roundRect(gearX, gearY, gearBoxW, gearBoxH, 10);
  ctx.fill();

  ctx.fillStyle = '#94a3b8';
  ctx.font = '700 10px "Fira Code", "Courier New", monospace';
  ctx.fillText('M', gearX + gearBoxW / 2, gearY + 18);

  ctx.fillStyle = '#f8fafc';
  ctx.font = `700 ${Math.round(radius * 0.43)}px "Fira Code", "Courier New", monospace`;
  ctx.fillText(telemetry.gear, gearX + gearBoxW / 2, gearY + gearBoxH * 0.72);

  const shiftBarW = Math.min(radius * 1.58, layout.centerW * 0.68);
  const shiftBarH = 7;
  const shiftX = cx - shiftBarW / 2;
  const shiftY = Math.min(layout.top + layout.height - 20, cy + radius + 9);
  const hue = 50 - telemetry.shiftProgress * 50;
  const shiftColor = `hsl(${hue} 100% 53%)`;

  ctx.fillStyle = 'rgba(255,255,255,0.14)';
  ctx.beginPath();
  ctx.roundRect(shiftX, shiftY, shiftBarW, shiftBarH, 6);
  ctx.fill();

  ctx.fillStyle = shiftColor;
  ctx.beginPath();
  ctx.roundRect(shiftX, shiftY, Math.max(8, shiftBarW * telemetry.shiftProgress), shiftBarH, 6);
  ctx.fill();

  ctx.textAlign = 'left';
};

const drawStartOverlay = (ctx: CanvasRenderingContext2D, width: number, height: number, state: CanvasHudState) => {
  ctx.fillStyle = 'rgba(2,6,23,0.85)';
  ctx.fillRect(0, 0, width, height);

  const cx = width / 2;
  const cy = height / 2;

  // Title - Guidelines: Bold, hierarchical
  ctx.shadowColor = 'rgba(59, 130, 246, 0.6)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#f8fafc';
  ctx.font = 'bold 84px "Outfit", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('APEX', cx, cy - 140);
  ctx.shadowBlur = 0;

  // Active Voice instruction
  ctx.fillStyle = 'rgba(255, 255, 255, 0.45)';
  ctx.font = 'bold 12px "Inter", sans-serif';
  drawTrackedText(ctx, 'ELIGE TU ESCUDERÍA', cx, cy - 85, 3);

  // Team Selection UI - Improved Spacing & Glassmorphism
  const teams = [
    { name: 'RED BULL', primary: '#0f172a', secondary: '#facc15', accent: '#ef4444' },
    { name: 'FERRARI', primary: '#dc2626', secondary: '#f8fafc', accent: '#111827' },
    { name: 'MCLAREN', primary: '#f97316', secondary: '#111827', accent: '#38bdf8' },
    { name: 'WILLIAMS', primary: '#2563eb', secondary: '#f8fafc', accent: '#0f172a' },
  ];

  const cardW = 125;
  const cardH = 155;
  const gap = 24;
  const totalW = (cardW * 4) + (gap * 3);
  const startX = cx - totalW / 2;

  teams.forEach((team, idx) => {
    const isSelected = state.selectedTeam?.name === team.name;
    const x = startX + idx * (cardW + gap);
    const y = cy - 50;

    // Premium Card Styling
    ctx.fillStyle = isSelected ? 'rgba(59, 130, 246, 0.25)' : 'rgba(255, 255, 255, 0.04)';
    ctx.strokeStyle = isSelected ? '#3b82f6' : 'rgba(255, 255, 255, 0.08)';
    ctx.lineWidth = isSelected ? 3 : 1;

    ctx.beginPath();
    ctx.roundRect(x, y, cardW, cardH, 14);
    ctx.fill();
    ctx.stroke();

    // Glow for selected
    if (isSelected) {
      ctx.shadowColor = 'rgba(59, 130, 246, 0.4)';
      ctx.shadowBlur = 15;
    }

    // Car Preview
    ctx.save();
    ctx.translate(x + cardW / 2, y + 55);
    ctx.scale(1.25, 1.25);
    drawCar(ctx, { x: 0, y: 0, angle: 0, speed: 0 }, team);
    ctx.restore();
    ctx.shadowBlur = 0;

    // Team Label - Title Case
    ctx.fillStyle = isSelected ? '#f8fafc' : '#64748b';
    ctx.font = isSelected ? 'bold 12px "Inter", sans-serif' : '600 11px "Inter", sans-serif';
    ctx.fillText(team.name, x + cardW / 2, y + 115);

    if (isSelected) {
      ctx.fillStyle = '#3b82f6';
      ctx.font = 'bold 10px "Inter", sans-serif';
      ctx.fillText('SELECCIONADO', x + cardW / 2, y + 138);
    }
  });

  // Footer Instructions - Clear actionable labels
  ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
  ctx.font = '600 13px "Inter", sans-serif';
  ctx.fillText('PRESIONA [C] PARA CAMBIAR DISEÑO', cx, cy + 155);

  ctx.fillStyle = '#3b82f6';
  ctx.font = 'bold 20px "Inter", sans-serif';
  ctx.fillText('PRESIONA [W] O [ESPACIO] PARA COMPETIR', cx, cy + 190);
};

const drawPauseOverlay = (ctx: CanvasRenderingContext2D, width: number, height: number) => {
  ctx.fillStyle = 'rgba(0,0,0,0.54)';
  ctx.fillRect(0, 0, width, height);

  const boxW = Math.min(500, width * 0.7);
  const boxH = 160;
  const x = (width - boxW) / 2;
  const y = (height - boxH) / 2;

  drawPanel(ctx, x, y, boxW, boxH, 20);

  ctx.fillStyle = '#f8fafc';
  ctx.font = '700 34px "Fira Code", "Courier New", monospace';
  ctx.textAlign = 'center';
  ctx.fillText('PAUSA', width / 2, y + 60);

  ctx.fillStyle = '#cbd5e1';
  ctx.font = '700 14px "Fira Code", "Courier New", monospace';
  ctx.fillText('ESC: CONTINUAR', width / 2, y + 98);
  ctx.fillText('R: REINICIAR CARRERA', width / 2, y + 124);
  ctx.textAlign = 'left';
};

const drawWrongWayAlert = (ctx: CanvasRenderingContext2D, width: number, _height: number, _cockpitHeight: number) => {
  const cx = width / 2;
  const cy = 45; // Top center position

  ctx.save();
  const pulse = (Math.sin(Date.now() / 150) + 1) / 2;
  const alpha = 0.6 + pulse * 0.4;
  const color = `rgba(239, 68, 68, ${alpha})`;
  const size = 24;

  // Draw Minimalist Red Caution Triangle
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  ctx.beginPath();
  ctx.moveTo(cx, cy - size);
  ctx.lineTo(cx - size, cy + size);
  ctx.lineTo(cx + size, cy + size);
  ctx.closePath();
  ctx.stroke();

  // Draw Exclamation Mark
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.fillRect(cx - 1.5, cy - size * 0.2, 3, size * 0.6);
  ctx.arc(cx, cy + size * 0.7, 2, 0, Math.PI * 2);
  ctx.fill();

  // Elegant "U-Turn" indicator (Always shown in Red stage)
  ctx.beginPath();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2.5;
  ctx.arc(cx, cy + size + 16, 8, Math.PI * 0.1, Math.PI * 1.5, true);
  ctx.stroke();

  // Arrow head for U-turn
  ctx.beginPath();
  ctx.moveTo(cx - 11, cy + size + 16);
  ctx.lineTo(cx - 8, cy + size + 11);
  ctx.lineTo(cx - 5, cy + size + 16);
  ctx.closePath();
  ctx.fill();

  ctx.restore();
};

export interface CanvasParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  hue: number;
  type: 'thrust' | 'impact';
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: CanvasParticle[]) {
  if (particles.length === 0) return;

  ctx.save();
  ctx.globalCompositeOperation = 'lighter';

  particles.forEach((particle) => {
    const lifeRatio = clamp(particle.life / particle.maxLife, 0, 1);

    if (particle.type === 'thrust') {
      ctx.strokeStyle = `hsla(${particle.hue}, 96%, 70%, ${lifeRatio * 0.65})`;
      ctx.lineWidth = Math.max(0.8, particle.size * 0.9);
      ctx.beginPath();
      ctx.moveTo(particle.x, particle.y);
      ctx.lineTo(particle.x - particle.vx * 1.4, particle.y - particle.vy * 1.4);
      ctx.stroke();
      return;
    }

    ctx.fillStyle = `hsla(${particle.hue}, 92%, 58%, ${lifeRatio * 0.85})`;
    ctx.beginPath();
    ctx.arc(particle.x, particle.y, Math.max(0.7, particle.size * lifeRatio), 0, Math.PI * 2);
    ctx.fill();
  });

  ctx.restore();
}

export function drawCanvasHUD(ctx: CanvasRenderingContext2D, state: CanvasHudState) {
  const { width, height } = ctx.canvas;
  const cockpitHeight = clamp(state.cockpitHeight, 152, 268);
  const layout = getCockpitLayout(width, height, cockpitHeight);

  drawCockpitShell(ctx, width, height, cockpitHeight);
  drawLeftLapPanel(ctx, state.laps, layout);
  drawRightTimingPanel(
    ctx,
    layout,
    state.currentDisplayTime,
    state.currentSector,
    state.isGameRunning,
    state.isPaused,
    state.sectorTimes,
    state.bestSectors,
    state.sessionBestSectors
  );
  drawBottomSpeedometer(ctx, layout, state.speed, state.throttleAmount, state.collisionFlash);

  if (!state.hasStarted) {
    drawStartOverlay(ctx, width, height, state);
  }

  if (state.isPaused) {
    drawPauseOverlay(ctx, width, height);
  }

  if (state.wrongWayStatus === 2 && state.isGameRunning && !state.isPaused) {
    drawWrongWayAlert(ctx, width, height, cockpitHeight);
  }
}
