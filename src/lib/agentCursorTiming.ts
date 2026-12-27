// Charge only time we could actually show. A blocked main thread cannot
// paint missed frames. Resume the gesture instead of jumping past its drop.
export function advanceCursor(elapsed: number, delta: number, duration: number, rate = 1) {
  const visible = Math.max(0, Math.min(delta, 40))
  const step = Math.min(visible * rate, duration * 0.045)
  return Math.min(duration, elapsed + step)
}

export function smoothStep(fraction: number) {
  const t = Math.max(0, Math.min(1, fraction))
  return t * t * t * (t * (6 * t - 15) + 10)
}
