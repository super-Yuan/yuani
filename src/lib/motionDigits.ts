import { bounded, motionTiming, type MotionOptions } from './motionFrames.ts'

export function formatDigits({ value, precision, grouping = true }: MotionOptions) {
  const digits = Math.floor(bounded(precision, 0, 6, 0))
  const number = Number.isFinite(value) ? value! : 0
  return new Intl.NumberFormat('en-US', {
    useGrouping: grouping,
    minimumFractionDigits: digits,
    maximumFractionDigits: digits,
  }).format(Object.is(number, -0) ? 0 : number)
}

// The DOM always contains the real, selectable final value. Only the previous
// face is temporary, and only places that changed participate in the flip.
export function digitClips(root: HTMLElement, options: MotionOptions, before: string | undefined) {
  const old = before?.replaceAll(',', '').split('.') ?? []
  const timing = motionTiming(options)
  const ascending = Number(old.join('.')) <= (options.value ?? 0)
  const angle = ascending ? 88 : -88
  const positions = Array.from(root.querySelectorAll<HTMLElement>('[data-motion-place]')).reverse()
  return positions.flatMap((slot, i) => {
    const face = slot.lastElementChild as HTMLElement
    const ghost = slot.firstElementChild as HTMLElement
    const place = Number(slot.dataset.motionPlace)
    const previous = place >= 0 ? old[0]?.at(-place - 1) : old[1]?.[-place - 1]
    if (previous === face.textContent) return []
    const at = Math.min(5, i) * Math.min(28, timing.duration * 0.045)
    const rotate = (n: number) => 'perspective(4em) rotateX(' + n + 'deg)'
    const show = {
      target: face,
      at,
      timing,
      holdEnd: false,
      keyframes: [
        { transform: rotate(-angle), opacity: 0, offset: 0 },
        { transform: rotate(-angle), opacity: 0, offset: 0.36 },
        { transform: rotate(angle * 0.05), opacity: 1, offset: 0.87 },
        { transform: rotate(0), opacity: 1, offset: 1 },
      ],
    }
    ghost.textContent = previous && /[0-9]/.test(previous) ? previous : '0'
    return [
      show,
      {
        target: ghost,
        at,
        timing,
        holdEnd: false,
        keyframes: [
          { transform: rotate(0), opacity: 1, offset: 0 },
          { transform: rotate(angle), opacity: 0, offset: 0.45 },
          { transform: rotate(angle), opacity: 0, offset: 1 },
        ],
      },
    ]
  })
}
