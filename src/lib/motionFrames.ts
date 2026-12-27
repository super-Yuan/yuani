import { bounded, springCurve, type MotionSpring } from './motionPhysics.ts'
export { bounded }
export type { MotionSpring }

export type MotionPreset = 'rise' | 'fade' | 'slide' | 'scale' | 'flip' | 'blur' | 'pop' | 'shake' | 'pulse'

export type MotionFrame = {
  x?: number
  y?: number
  scale?: number
  rotate?: number
  opacity?: number
  blur?: number
  offset?: number
}

export type MotionScroll = {
  source?: 'nearest' | 'window'
  axis?: 'x' | 'y'
  start?: number
  end?: number
}

export type MotionTrack = {
  target: number
  at?: number
  preset?: MotionPreset
  duration?: number
  frames?: readonly MotionFrame[]
  path?: string
  rotateAlongPath?: boolean
  easing?: 'standard' | 'out' | 'in-out' | 'spring' | 'linear'
  spring?: MotionSpring
}

export type MotionOptions = Omit<MotionTrack, 'target' | 'at'> & {
  sharedId?: string
  scroll?: boolean | MotionScroll
  value?: number
  precision?: number
  grouping?: boolean
  timeline?: readonly MotionTrack[]
  show?: boolean
  trigger?: 'mount' | 'manual' | 'hover' | 'press' | 'inView'
  once?: boolean
  replayKey?: number | string
  exitDuration?: number
  delay?: number
  progress?: number
  paused?: boolean
  speed?: number
  stagger?: number
  layout?: boolean
  onFinish?: (phase: 'enter' | 'exit') => void
  onProgress?: (p: number) => void
}

const presets: Record<MotionPreset, MotionFrame[]> = {
  rise: [{ opacity: 0, y: 18 }, {}],
  fade: [{ opacity: 0 }, {}],
  slide: [{ opacity: 0, x: -28 }, {}],
  scale: [{ opacity: 0, scale: 0.82 }, {}],
  flip: [{ opacity: 0, scale: 0.93 }, {}],
  blur: [{ opacity: 0, blur: 9, y: 6 }, {}],
  pop: [{ opacity: 0, scale: 0.62 }, { scale: 1.065, offset: 0.58 }, { scale: 0.985, offset: 0.82 }, {}],
  shake: [{}, { x: -7 }, { x: 6 }, { x: -4 }, { x: 3 }, { x: -1 }, {}],
  pulse: [{}, { scale: 1.09, offset: 0.42 }, {}],
}

const curves = {
  standard: 'cubic-bezier(.22,.72,.24,1)',
  out: 'cubic-bezier(.16,1,.3,1)',
  'in-out': 'cubic-bezier(.65,0,.35,1)',
  linear: 'linear',
  spring: 'cubic-bezier(.25,1.42,.44,1)',
}

export function motionTiming(options: MotionOptions) {
  const { easing = 'standard' } = options
  const spring = options.spring ? springCurve(options.spring) : undefined
  const duration = bounded(
    options.duration,
    0,
    10000,
    spring?.duration ?? (options.value != null ? 520 : 360),
  )
  return {
    duration,
    exit: bounded(options.exitDuration, 0, 10000, Math.round(duration * 0.68)),
    delay: bounded(options.delay, 0, 10000, 0),
    stagger: bounded(options.stagger, 0, 1000, 0),
    easing: spring
      ? typeof CSS !== 'undefined' && !CSS.supports('animation-timing-function', spring.easing)
        ? curves.spring
        : spring.easing
      : Object.hasOwn(curves, easing)
        ? curves[easing]
        : curves.standard,
  }
}

// Generate a limited set of typed keyframes. Even runtime JSON never becomes CSS input.
export function motionFrames({ trigger, frames, preset = 'rise' }: MotionOptions) {
  const custom =
    Array.isArray(frames) &&
    frames.length >= 2 &&
    frames.length <= 64 &&
    frames.every((frame) => frame && typeof frame === 'object')
  const hover = trigger === 'hover'
  const press = trigger === 'press'
  const source: readonly MotionFrame[] = custom
    ? frames!
    : hover
      ? [{}, { y: -4, scale: 1.018 }]
      : press
        ? [{}, { scale: 0.955 }]
        : Object.hasOwn(presets, preset)
          ? presets[preset]
          : presets.rise
  const flip = !custom && !hover && !press && preset === 'flip'
  const hasBlur = source.some((f) => f.blur != null)
  const hasOpacity = source.some((f) => f.opacity != null)
  const hasTransform = source.some((f) => f.x != null || f.y != null || f.rotate != null || f.scale != null)
  let last = 0
  const keyframes: Keyframe[] = source.map((f, i) => {
    const frame: Keyframe = {}
    if (hasTransform) {
      const x = bounded(f.x, -4096, 4096, 0)
      const y = bounded(f.y, -4096, 4096, 0)
      const rotation = bounded(f.rotate, -3600, 3600, 0)
      const scale = bounded(f.scale, 0, 10, 1)
      const depth = flip ? 'perspective(600px) rotateX(' + (i ? 0 : -72) + 'deg) ' : ''
      frame.transform =
        depth + 'translate3d(' + x + 'px,' + y + 'px,0) rotate(' + rotation + 'deg) scale(' + scale + ')'
    }
    if (hasBlur) frame.filter = 'blur(' + bounded(f.blur, 0, 32, 0) + 'px)'
    if (hasOpacity) frame.opacity = bounded(f.opacity, 0, 1, 1)
    if (i === 0 || i === source.length - 1) frame.offset = i === 0 ? 0 : 1
    else if (f.offset != null) frame.offset = last = bounded(f.offset, last, 1, last)
    return frame
  })
  return { keyframes, holdEnd: custom || hover || press }
}
