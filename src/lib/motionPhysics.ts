export type MotionSpring = {
  mass?: number
  stiffness?: number
  damping?: number
  velocity?: number
}

export function bounded(value: number | undefined, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value) ? Math.max(min, Math.min(value, max)) : fallback
}

// Exact step response of m x'' + c x' + k(x - 1) = 0. Positive initial
// velocity points towards the target, in units of the full distance per second.
export function springResponse(config: MotionSpring) {
  const mass = bounded(config.mass, 0.1, 20, 1)
  const omega = Math.sqrt(bounded(config.stiffness, 1, 2000, 170) / mass)
  const decay = bounded(config.damping, 0.1, 200, 18) / (2 * mass)
  const speed = bounded(config.velocity, -20, 20, 0)
  const delta = omega * omega - decay * decay
  if (Math.abs(delta) < 1e-6) {
    return (t: number) => 1 - (1 + (decay - speed) * t) * Math.exp(-decay * t)
  }
  const w = Math.sqrt(Math.abs(delta))
  if (delta > 0) {
    return (t: number) =>
      1 - Math.exp(-decay * t) * (Math.cos(w * t) + ((decay - speed) / w) * Math.sin(w * t))
  }
  const a = (w + decay - speed) / (2 * w)
  return (t: number) => 1 - a * Math.exp((w - decay) * t) - (1 - a) * Math.exp((-decay - w) * t)
}

export function springCurve(config: MotionSpring) {
  const response = springResponse(config)
  // Require a quiet interval, not just a crossing of the rest position.
  let quiet = 0
  let duration = 0
  let last = 0
  for (; duration < 6000 && quiet < 100; duration += 10) {
    const x = response(duration / 1000)
    quiet = Math.abs(1 - x) < 0.001 && Math.abs(x - last) < 0.0002 ? quiet + 10 : 0
    last = x
  }
  const count = Math.min(360, Math.ceil(duration / 10))
  const points = Array.from({ length: count + 1 }, (_, i) => {
    if (i === 0 || i === count) return i / count
    const t = i / count
    const x = response((t * duration) / 1000)
    // Settle even pathological low-damping input without jumping on the last frame.
    const weight = quiet < 100 ? Math.min(1, (1 - t) * 5) : 1
    return Math.round((1 + (x - 1) * weight) * 100000) / 100000
  })
  return { duration, easing: 'linear(' + points.join(',') + ')' }
}
