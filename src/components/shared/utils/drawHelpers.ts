import type { Fruit, SliceTrail, SliceParticle, FruitNinjaState } from '../../../types/fruitNinja';

export function drawBackground(ctx: CanvasRenderingContext2D, w: number, h: number) {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#0f0c29');
  grad.addColorStop(0.5, '#302b63');
  grad.addColorStop(1, '#24243e');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Subtle radial glow at center
  const glow = ctx.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, Math.max(w, h) * 0.7);
  glow.addColorStop(0, 'rgba(88,28,135,0.15)');
  glow.addColorStop(1, 'transparent');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);
}

export function drawFruit(ctx: CanvasRenderingContext2D, fruit: Fruit) {
  ctx.save();
  ctx.translate(fruit.x, fruit.y);
  ctx.rotate(fruit.rotation);

  // Shadow under each fruit
  ctx.shadowColor = 'rgba(0,0,0,0.4)';
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 4;

  ctx.font = `${fruit.radius * 2}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(fruit.emoji, 0, 0);

  ctx.restore();
}

export function drawSlicedHalf(
  ctx: CanvasRenderingContext2D,
  emoji: string,
  x: number,
  y: number,
  radius: number,
  rotation: number,
  clipSide: 'left' | 'right'
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);

  // Clip to show only half
  ctx.beginPath();
  if (clipSide === 'left') {
    ctx.rect(-radius * 1.5, -radius * 1.5, radius * 1.5, radius * 3);
  } else {
    ctx.rect(0, -radius * 1.5, radius * 1.5, radius * 3);
  }
  ctx.clip();

  ctx.font = `${radius * 2}px serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.globalAlpha = 0.7;
  ctx.fillText(emoji, 0, 0);

  ctx.restore();
}

export function drawTrail(ctx: CanvasRenderingContext2D, trail: SliceTrail[], maxTrailAge: number) {
  if (trail.length < 2) return;

  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 1; i < trail.length; i++) {
    const prev = trail[i - 1];
    const curr = trail[i];
    const t = 1 - curr.age / maxTrailAge;
    if (t <= 0) continue;

    ctx.strokeStyle = `rgba(255, 255, 255, ${t * 0.85})`;
    ctx.lineWidth = Math.max(1, t * 6);
    ctx.shadowColor = `rgba(167, 139, 250, ${t * 0.6})`;
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(curr.x, curr.y);
    ctx.stroke();
  }

  ctx.restore();
}

export function drawParticles(ctx: CanvasRenderingContext2D, particles: SliceParticle[]) {
  particles.forEach((p) => {
    const t = p.life / p.maxLife;
    if (t <= 0) return;

    ctx.save();
    ctx.globalAlpha = t;

    if (p.emoji) {
      ctx.font = `${Math.round(p.size)}px serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(p.emoji, p.x, p.y);
    } else {
      ctx.fillStyle = p.color;
      ctx.beginPath();
      ctx.arc(p.x, p.y, Math.max(0.5, p.size * t), 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.restore();
  });
}

export function drawHUD(
  ctx: CanvasRenderingContext2D,
  w: number,
  _h: number,
  state: FruitNinjaState,
  dpr: number
) {
  const fontSize = Math.round(Math.min(w * 0.04, 22) / dpr) * dpr;
  const pad = Math.round(16 * dpr) / dpr;

  ctx.save();
  ctx.textBaseline = 'top';

  // Score — top-left
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(pad, pad, Math.max(120, w * 0.28), fontSize * 3.6, 12);
  ctx.fill();

  ctx.font = `bold ${fontSize}px "Inter", "Fira Code", monospace`;
  ctx.fillStyle = '#fbbf24';
  ctx.fillText(`⭐ ${state.score}`, pad + 12, pad + 8);

  ctx.font = `600 ${Math.round(fontSize * 0.78)}px "Inter", monospace`;
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText(`🔪 ${state.fruitsCut}`, pad + 12, pad + fontSize + 12);
  ctx.fillText(
    `⏱ ${Math.floor(state.elapsed / 1000)}s`,
    pad + 12,
    pad + fontSize * 2 + 14
  );

  // Missed fruits — top-right
  const missedW = Math.max(90, w * 0.2);
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.beginPath();
  ctx.roundRect(w - pad - missedW, pad, missedW, fontSize * 1.8, 12);
  ctx.fill();

  const missedRatio = state.missedFruits / state.maxMissed;
  const missedColor = missedRatio > 0.7 ? '#ef4444' : missedRatio > 0.4 ? '#f59e0b' : '#22c55e';
  ctx.font = `bold ${Math.round(fontSize * 0.85)}px "Inter", monospace`;
  ctx.fillStyle = missedColor;
  ctx.fillText(
    `💀 ${state.missedFruits}/${state.maxMissed}`,
    w - pad - missedW + 10,
    pad + 8
  );

  ctx.restore();
}

export function drawGameOver(ctx: CanvasRenderingContext2D, w: number, h: number, state: FruitNinjaState) {
  ctx.fillStyle = 'rgba(0, 0, 0, 0.75)';
  ctx.fillRect(0, 0, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const titleSize = Math.min(w * 0.1, 56);
  const subSize = Math.min(w * 0.05, 26);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Game Over title
  ctx.shadowColor = 'rgba(239, 68, 68, 0.6)';
  ctx.shadowBlur = 30;
  ctx.fillStyle = '#fca5a5';
  ctx.font = `bold ${titleSize}px "Outfit", "Inter", sans-serif`;
  ctx.fillText('GAME OVER', cx, cy - titleSize * 1.4);
  ctx.shadowBlur = 0;

  // Stats
  ctx.fillStyle = '#e2e8f0';
  ctx.font = `600 ${subSize}px "Inter", monospace`;
  ctx.fillText(`Puntuación: ${state.score}`, cx, cy - subSize * 0.5);
  ctx.fillText(`Frutas cortadas: ${state.fruitsCut}`, cx, cy + subSize * 1.2);

  ctx.fillStyle = '#94a3b8';
  ctx.font = `500 ${Math.round(subSize * 0.8)}px "Inter", monospace`;
  ctx.fillText(
    `Tiempo: ${Math.floor(state.elapsed / 1000)}s`,
    cx,
    cy + subSize * 2.8
  );

  // Restart hint
  const pulse = (Math.sin(Date.now() / 400) + 1) / 2;
  ctx.fillStyle = `rgba(251, 191, 36, ${0.5 + pulse * 0.5})`;
  ctx.font = `bold ${Math.round(subSize * 0.9)}px "Inter", sans-serif`;
  ctx.fillText('TOCA PARA REINICIAR', cx, cy + subSize * 5);
}

export function drawStartScreen(ctx: CanvasRenderingContext2D, w: number, h: number) {
  drawBackground(ctx, w, h);

  const cx = w / 2;
  const cy = h / 2;
  const titleSize = Math.min(w * 0.12, 64);
  const subSize = Math.min(w * 0.045, 22);

  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Title
  ctx.shadowColor = 'rgba(168, 85, 247, 0.6)';
  ctx.shadowBlur = 40;
  ctx.fillStyle = '#f8fafc';
  ctx.font = `bold ${titleSize}px "Outfit", "Inter", sans-serif`;
  ctx.fillText('🍉 FRUIT', cx, cy - titleSize * 1.1);
  ctx.fillText('SLASH', cx, cy - titleSize * 0.05);
  ctx.shadowBlur = 0;

  // Subtitle
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.font = `600 ${subSize}px "Inter", sans-serif`;
  ctx.fillText('Desliza para cortar las frutas', cx, cy + titleSize * 0.8);

  // Start hint
  const pulse = (Math.sin(Date.now() / 350) + 1) / 2;
  ctx.fillStyle = `rgba(250, 204, 21, ${0.45 + pulse * 0.55})`;
  ctx.font = `bold ${Math.round(subSize * 1.1)}px "Inter", sans-serif`;
  ctx.fillText('TOCA PARA JUGAR', cx, cy + titleSize * 1.6);

  // Decorative floating fruits
  const time = Date.now() / 1000;
  const decorFruits = ['🍎', '🍊', '🍇', '🍉', '🍓', '🍑'];
  decorFruits.forEach((emoji, i) => {
    const angle = (i / decorFruits.length) * Math.PI * 2 + time * 0.3;
    const radius = Math.min(w, h) * 0.32;
    const fx = cx + Math.cos(angle) * radius;
    const fy = cy + Math.sin(angle) * radius * 0.5 + Math.sin(time * 1.5 + i) * 15;
    ctx.globalAlpha = 0.5;
    ctx.font = `${Math.round(Math.min(w * 0.08, 40))}px serif`;
    ctx.fillText(emoji, fx, fy);
    ctx.globalAlpha = 1;
  });
}
