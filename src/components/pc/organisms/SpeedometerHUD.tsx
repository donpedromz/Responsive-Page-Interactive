import React from 'react';

interface SpeedometerHUDProps {
  rawSpeed: number;
  isPaused: boolean;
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

const getTelemetry = (rawSpeed: number) => {
  const kmh = Math.max(0, Math.round(Math.abs(rawSpeed) * 40));

  if (rawSpeed < -0.2) {
    const reverseProgress = clamp(kmh / 70, 0, 1);
    return {
      kmh,
      gear: 'R',
      shiftProgress: reverseProgress,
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
  const nextShiftIn = selectedBand.gear === '6' ? null : Math.max(0, selectedBand.max - kmh);

  return {
    kmh,
    gear: selectedBand.gear,
    shiftProgress,
    nextShiftAt: selectedBand.max,
    nextShiftIn,
    gearIndex: Number(selectedBand.gear) + 1,
  };
};

export const SpeedometerHUD: React.FC<SpeedometerHUDProps> = ({ rawSpeed, isPaused }) => {
  const telemetry = getTelemetry(rawSpeed);
  const heatHue = 50 - telemetry.shiftProgress * 50;
  const heatColor = `hsl(${heatHue} 100% 53%)`;

  return (
    <div className="pointer-events-none mx-auto w-full">
      <div className="mx-auto flex w-[min(100%,19rem)] flex-col items-center gap-3">
        <div className="relative flex h-44 w-44 items-center justify-center rounded-full border border-white/20 bg-black/90 shadow-[0_0_50px_rgba(0,0,0,0.75)]">
          <div className="absolute inset-[12px] rounded-full border border-white/10" />
          <div className="absolute inset-[24px] rounded-full bg-gradient-to-b from-white/8 to-transparent" />

          <div className="relative z-10 text-center">
            <p className="text-[10px] uppercase tracking-[0.25em] text-slate-400">Velocidad</p>
            <p className="text-5xl font-black tabular-nums leading-none text-white">{telemetry.kmh}</p>
            <p className="mt-1 text-xs uppercase tracking-[0.2em] text-slate-300">km/h</p>
          </div>

          <div className="absolute right-5 top-1/2 -translate-y-1/2 rounded-lg border border-white/20 bg-white/5 px-3 py-2 text-center backdrop-blur-sm">
            <p className="text-[9px] uppercase tracking-[0.2em] text-slate-400">Marcha</p>
            <p className="text-2xl font-black leading-none text-white">{telemetry.gear}</p>
          </div>

          {isPaused && (
            <div className="absolute left-1/2 top-4 -translate-x-1/2 rounded-full border border-yellow-400/40 bg-yellow-300/20 px-2 py-0.5 text-[9px] font-bold uppercase tracking-[0.18em] text-yellow-100">
              Pausa
            </div>
          )}
        </div>

        <div className="w-full rounded-2xl border border-white/20 bg-black/35 p-3 backdrop-blur-md">
          <div className="mb-2 h-1.5 overflow-hidden rounded-full bg-white/10">
            <div
              className="h-full rounded-full transition-all duration-200"
              style={{ width: `${Math.max(6, telemetry.shiftProgress * 100)}%`, backgroundColor: heatColor }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] uppercase tracking-[0.18em] text-slate-300">
            <span>Shift line</span>
            <span style={{ color: heatColor }}>Zona de cambio</span>
          </div>

          <div className="mt-3 flex items-center justify-between gap-1">
            {['R', 'N', '1', '2', '3', '4', '5', '6'].map((gearLabel, index) => {
              const isCurrent = index === telemetry.gearIndex;
              return (
                <span
                  key={gearLabel}
                  className={`flex h-8 w-8 items-center justify-center rounded-md border text-xs font-black transition-all duration-150 ${
                    isCurrent
                      ? 'border-white/50 bg-white/15 text-white shadow-[0_0_14px_rgba(255,255,255,0.25)]'
                      : 'border-white/15 bg-white/[0.04] text-slate-400'
                  }`}
                >
                  {gearLabel}
                </span>
              );
            })}
          </div>

          <p className="mt-2 text-center text-[11px] text-slate-300">
            {telemetry.nextShiftIn === null
              ? 'Marcha maxima alcanzada'
              : `Siguiente cambio en ${telemetry.nextShiftIn} km/h (hasta ${telemetry.nextShiftAt} km/h)`}
          </p>
        </div>
      </div>
    </div>
  );
};
