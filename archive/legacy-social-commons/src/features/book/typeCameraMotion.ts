export const TYPE_CRUISE = Object.freeze({ period: 48, fps: 30, pointerSettle: 0.9 });

/** A closed, continuous camera path: no replay seam and no return-to-start cut. */
export function typeCameraPose(seconds: number, pointerX = 0, pointerY = 0) {
  const phase = (seconds * Math.PI * 2) / TYPE_CRUISE.period;
  const x = Math.max(-1, Math.min(1, pointerX));
  const y = Math.max(-1, Math.min(1, pointerY));
  return {
    position: [
      Math.sin(phase) * 1.05 + x * 0.55,
      9 + Math.sin(phase * 2) * 0.12 + y * 0.1,
      11 - (1 - Math.cos(phase)) * 0.18,
    ] as const,
    target: [Math.sin(phase) * 0.84 + x * 0.44, 0, 4] as const,
  };
}

export function followTypePointer(current: number, target: number, seconds: number) {
  return (
    current +
    (target - current) * (1 - Math.exp((-3 * Math.max(0, seconds)) / TYPE_CRUISE.pointerSettle))
  );
}

/** Sparse, small breathing movements leave the main pointer response dominant. */
export function idleTypeLift(index: number, seconds: number, limit: number) {
  if (index % 17 !== 3) return 0;
  const wave = (Math.sin((seconds * Math.PI * 2) / 20 + index * 0.71) + 1) / 2;
  return Math.min(0.065, limit * 0.14) * wave ** 6;
}
