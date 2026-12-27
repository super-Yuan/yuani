import { reducedMotion } from './motion.ts'
import {
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
} from 'react'

export type SpaceSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl' | number
type Gap = SpaceSize | readonly [SpaceSize, SpaceSize]
type Align = 'start' | 'center' | 'end' | 'baseline' | 'stretch'
type LayoutProps = ComponentPropsWithRef<'div'> & { align?: Align; animated?: boolean }
export type SpaceProps = LayoutProps & {
  direction?: 'horizontal' | 'vertical'
  size?: Gap
  wrap?: boolean
  justify?: 'start' | 'center' | 'end' | 'space-between' | 'space-around' | 'space-evenly'
}
export type GridColumns = number | { base: number; sm?: number; md?: number; lg?: number }
export type GridProps = LayoutProps & { columns?: GridColumns; gap?: Gap }
export type GridItemProps = ComponentPropsWithRef<'div'> & { span?: GridColumns }

function gapValue(value: Gap) {
  const unit = (v: SpaceSize) =>
    typeof v === 'number'
      ? (Number.isFinite(v) ? Math.max(0, v) : 0) + 'px'
      : 'var(--yuani-space-' + { xs: 1, sm: 2, md: 3, lg: 4, xl: 6 }[v] + ')'
  return typeof value === 'object' ? unit(value[0]) + ' ' + unit(value[1]) : unit(value)
}

type Box = [x: number, y: number, width: number, height: number]

// Read all layout boxes before writing animations. A new layout can interrupt a move.
export function useFlow<T extends HTMLElement = HTMLDivElement>(animated: boolean) {
  const ref = useRef<T>(null)
  const last = useRef(new Map<HTMLElement, Box>())
  const moving = useRef(new Map<HTMLElement, { motion: Animation; delta: Box }>())
  function measure() {
    const root = ref.current
    if (!root || !animated || !root.offsetWidth) return
    const positions = new Map<HTMLElement, Box>()
    for (const el of root.children) {
      if (el instanceof HTMLElement && el.offsetParent === root)
        positions.set(el, [el.offsetLeft, el.offsetTop, el.offsetWidth, el.offsetHeight])
    }
    const reduce = reducedMotion(root)
    for (const [el, { motion }] of moving.current) {
      if (!positions.has(el) || reduce) {
        motion.cancel()
        moving.current.delete(el)
      }
    }
    if (!reduce)
      positions.forEach(([x, y, w, h], el) => {
        const prev = last.current.get(el)
        if (
          !prev ||
          !w ||
          !h ||
          !prev[2] ||
          !prev[3] ||
          (x === prev[0] && y === prev[1] && w === prev[2] && h === prev[3])
        )
          return
        const running = moving.current.get(el)
        const delta: Box = [prev[0] - x, prev[1] - y, prev[2] - w, prev[3] - h]
        if (running) {
          const remaining = 1 - (running.motion.effect?.getComputedTiming().progress ?? 1)
          running.delta.forEach((v, i) => (delta[i] += v * remaining))
          running.motion.cancel()
        }
        const [dx, dy, dw, dh] = delta
        // Compensate for the default center origin when a tile changes its span.
        const start =
          'translate(' +
          (dx + dw / 2) +
          'px,' +
          (dy + dh / 2) +
          'px) scale(' +
          (1 + dw / w) +
          ',' +
          (1 + dh / h) +
          ')'
        const motion = el.animate?.([{ transform: start }, { transform: 'translate(0px,0px) scale(1,1)' }], {
          duration: 340,
          easing: 'cubic-bezier(.2,.8,.2,1)',
          composite: 'add',
        })
        if (motion) {
          moving.current.set(el, { motion, delta })
          motion.onfinish = () => {
            if (moving.current.get(el)?.motion === motion) moving.current.delete(el)
          }
        }
      })
    last.current = positions
  }
  useLayoutEffect(measure)
  useLayoutEffect(() => {
    if (!animated) return
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined
    observer?.observe(ref.current!)
    return () => {
      observer?.disconnect()
      for (const { motion } of moving.current.values()) motion.cancel()
      moving.current.clear()
      last.current.clear()
    }
  }, [animated])
  return ref
}

export function Space({
  direction = 'horizontal',
  size = 'sm',
  align,
  justify = 'start',
  wrap,
  animated = false,
  ref,
  style,
  className,
  ...props
}: SpaceProps) {
  const root = useFlow(animated)
  useImperativeHandle(ref, () => root.current!, [])
  const column = direction === 'vertical'
  return (
    <div
      {...props}
      ref={root}
      className={['yuani-space', className].filter(Boolean).join(' ')}
      style={{
        flexDirection: column ? 'column' : 'row',
        flexWrap: (wrap ?? !column) ? 'wrap' : 'nowrap',
        alignItems: align ?? (column ? 'stretch' : 'center'),
        justifyContent: justify,
        gap: gapValue(size),
        ...style,
      }}
    />
  )
}

// Resolve omitted breakpoints from the previous size. Columns and spans use the same rules.
function counts(name: 'cols' | 'span', value: GridColumns) {
  const numbers = typeof value === 'number' ? { base: value } : value
  const props: Record<string, number> = {}
  let n = 1
  for (const key of ['base', 'sm', 'md', 'lg'] as const) {
    const raw = numbers[key]
    if (raw !== undefined && Number.isFinite(raw)) n = Math.min(24, Math.max(1, Math.floor(raw)))
    props['--yuani-' + name + '-' + key] = n
  }
  return props as CSSProperties
}
export function Grid({
  columns = 2,
  gap = 'md',
  align = 'stretch',
  animated = false,
  style,
  className,
  children,
  ...props
}: GridProps) {
  const inner = useFlow(animated)
  return (
    <div
      {...props}
      className={['yuani-grid', className].filter(Boolean).join(' ')}
      style={{ ...counts('cols', columns), ...style }}
    >
      <div ref={inner} className="yuani-grid-track" style={{ gap: gapValue(gap), alignItems: align }}>
        {children}
      </div>
    </div>
  )
}
export function GridItem({ span = 1, style, className, ...props }: GridItemProps) {
  return (
    <div
      {...props}
      className={['yuani-grid-item', className].filter(Boolean).join(' ')}
      style={{ ...counts('span', span), ...style }}
    />
  )
}
