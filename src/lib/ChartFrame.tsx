import { reducedMotion } from './motion.ts'
import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type Ref } from 'react'
import { ChartNoAxesCombined } from 'lucide-react'

export type ChartSeries = { name: string; values: readonly (number | null)[]; color?: string }
export type ChartDatum = { label: string; value: number; color?: string }
export type ChartOptions = {
  'aria-label'?: string
  height?: number
  animated?: boolean
  tooltip?: boolean
  legend?: boolean
  unit?: string
  formatValue?: (value: number) => string
  selected?: number | null
  defaultSelected?: number
  onSelect?: (index: number) => void
  empty?: ReactNode
  className?: string
  style?: CSSProperties
}
export type ChartItem = {
  x: number
  y: number
  label: string
  rows: { name: string; value: string; color?: string }[]
  disabled?: boolean
}
export const chartColor = (index: number) => 'var(--yuani-chart-' + ((index % 6) + 1) + ')'
const number = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 5 })
export function chartValue(value: number, options: ChartOptions) {
  if (!Number.isFinite(value)) return '—'
  return options.formatValue?.(value) ?? number.format(value) + (options.unit ?? '')
}

export function useChartSize(preferred = 248) {
  const ref = useRef<HTMLDivElement>(null)
  const [width, measure] = useState(460)
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const update = () => {
      if (el.clientWidth > 0) measure(el.clientWidth)
    }
    update()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(update) : null
    observer?.observe(el)
    return () => observer?.disconnect()
  }, [])
  const height = Number.isFinite(preferred) ? Math.round(Math.max(120, Math.min(1600, preferred))) : 248
  return { width, height, ref }
}

// Keep one clock for all coordinates in a chart. A new target continues from
// the last painted frame, even during a quick series of filter changes.
export function useChartTween(
  values: readonly number[],
  animated = true,
  host?: { current: Element | null },
): number[] {
  const [painted, paint] = useState(() => Array.from(values))
  const last = useRef<number[]>([])
  const signature = values.join(',')
  useLayoutEffect(() => {
    const to = Array.from(values)
    const start = to.map((v, i) =>
      Number.isFinite(last.current[i]) ? last.current[i] : Number.isFinite(v) ? 0 : v,
    )
    function show(next: number[]) {
      last.current = next
      paint(next)
    }
    if (
      !animated ||
      reducedMotion(host?.current) ||
      !to.length ||
      to.every((v, i) => Object.is(v, start[i]))
    ) {
      show(to)
      return
    }
    show(start)
    const time = performance.now()
    let frame = requestAnimationFrame(draw)
    function draw(now: number) {
      const t = Math.min(1, Math.max(0, (now - time) / 520))
      if (t === 1 || reducedMotion(host?.current)) {
        show(to)
        return
      }
      const weight = (1 - t) ** 4 * (1 + 2 * t)
      show(to.map((v, i) => start[i] * weight + v * (1 - weight)))
      frame = requestAnimationFrame(draw)
    }
    return () => cancelAnimationFrame(frame)
  }, [signature, animated])
  return !animated || painted.length !== values.length ? Array.from(values) : painted
}

type LegendEntry = { name: string; color: string; value?: string; disabled?: boolean }
export function useChartLegend(
  entries: readonly LegendEntry[],
  enabled = true,
  onVisibilityChange?: (visible: readonly boolean[]) => void,
) {
  const [hidden, hide] = useState<string[]>([])
  const key = (i: number) => entries[i].name + '-' + i
  const toggles = enabled && entries.length > 1
  const mask = entries.map((entry, i) => !entry.disabled && (!toggles || !hidden.includes(key(i))))
  const visible = mask.some(Boolean) ? mask : entries.map((item) => !item.disabled)
  const count = visible.filter(Boolean).length
  const legend = enabled && entries.length > 0 && (
    <div role="group" className="yuani-chart-key" aria-label="图例">
      {entries.map(({ name, color, value, disabled }, i) => {
        const last = visible[i] && count === 1
        const label = (
          <>
            <i style={{ backgroundColor: color }} aria-hidden />
            <span>{name}</span>
            {value !== undefined && <b>{value}</b>}
          </>
        )
        return toggles ? (
          <button
            type="button"
            key={key(i)}
            aria-pressed={visible[i]}
            aria-disabled={last || disabled || undefined}
            disabled={disabled}
            title={last ? '至少保留一项' : (visible[i] ? '隐藏' : '显示') + name}
            onClick={() => {
              if (last || disabled) return
              const next = visible.map((value, j) => (i === j ? !value : value))
              hide(entries.flatMap((_, j) => (next[j] ? [] : [key(j)])))
              onVisibilityChange?.(next)
            }}
          >
            {label}
          </button>
        ) : (
          <span key={key(i)}>{label}</span>
        )
      })}
    </div>
  )
  return { visible, legend }
}

type Frame = {
  options: ChartOptions
  sizeRef: Ref<HTMLDivElement>
  height: number
  items: readonly ChartItem[]
  hitTest: (x: number, y: number) => number | null
  legend?: ReactNode
  columns?: number
  empty?: boolean
  children: (state: { active: number | null; selected: number | null }) => ReactNode
}

function ChartTip({ item }: { item: ChartItem }) {
  const ref = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    const tip = ref.current
    const parent = tip?.parentElement
    if (!tip || !parent) return
    const toRight = item.x + tip.offsetWidth + 18 <= parent.clientWidth || item.x < parent.clientWidth / 2
    const x = toRight ? item.x + 14 : item.x - tip.offsetWidth - 14
    const y = item.y - tip.offsetHeight / 2
    const fit = (n: number, size: number) => Math.max(4, Math.min(size - 4, n))
    tip.style.transform =
      'translate3d(' +
      Math.round(fit(x, parent.clientWidth - tip.offsetWidth)) +
      'px,' +
      Math.round(fit(y, parent.clientHeight - tip.offsetHeight)) +
      'px,0)'
  })
  // The active option already announces this label and every series value.
  return (
    <div className="yuani-chart-tip" aria-hidden="true" ref={ref}>
      <strong>{item.label}</strong>
      {item.rows.map((row, i) => (
        <div key={i}>
          {row.color && <i style={{ backgroundColor: row.color }} />}
          <span>{row.name}</span>
          <b>{row.value}</b>
        </div>
      ))}
    </div>
  )
}

export function ChartFrame({
  options,
  sizeRef,
  height,
  items,
  hitTest,
  legend,
  columns = 1,
  empty,
  children,
}: Frame) {
  const id = useId()
  const [local, setLocal] = useState<number | null>(options.defaultSelected ?? null)
  const [cursor, point] = useState<number | null>(null)
  const valid = (index: number | null) =>
    index !== null && items[index] && !items[index].disabled ? index : null
  const selected = valid(options.selected === undefined ? local : options.selected)
  const focus = valid(cursor)
  const active = focus ?? selected
  const first = items.findIndex((item) => !item.disabled)
  const unavailable = empty || first < 0
  function commit(index: number | null) {
    if (index === null) return
    if (options.selected === undefined) setLocal(index)
    options.onSelect?.(index)
  }
  function at(e: { clientX: number; clientY: number; currentTarget: HTMLDivElement }) {
    const el = e.currentTarget
    const rect = el.getBoundingClientRect()
    if (!rect.width || !rect.height) return null
    return valid(
      hitTest(
        ((e.clientX - rect.left) * el.clientWidth) / rect.width,
        ((e.clientY - rect.top) * height) / rect.height,
      ),
    )
  }
  function navigate(key: string) {
    const next = key === 'ArrowRight' || key === 'ArrowDown' || key === 'Home'
    const step = (next ? 1 : -1) * (key === 'ArrowUp' || key === 'ArrowDown' ? columns : 1)
    const start =
      key === 'Home' || key === 'End' || active === null ? (next ? 0 : items.length - 1) : active + step
    for (let i = start; i >= 0 && i < items.length; i += step)
      if (!items[i].disabled) {
        point(i)
        break
      }
  }
  const label = options['aria-label'] || '数据图表'
  return (
    <div
      className={['yuani-chart', options.className].filter(Boolean).join(' ')}
      style={options.style}
      ref={sizeRef}
      data-motion={options.animated !== false}
    >
      {unavailable ? (
        <div className="yuani-chart-none" role="status" style={{ minHeight: height }}>
          {options.empty ?? (
            <>
              <ChartNoAxesCombined size={28} aria-hidden />
              暂无可用数据
            </>
          )}
        </div>
      ) : (
        <>
          <span hidden id={id}>
            方向键浏览数据，Home 和 End 跳到首尾，回车或空格选中，Esc 关闭提示。
          </span>
          <div
            className="yuani-chart-plot"
            style={{ height }}
            role="listbox"
            aria-label={label}
            aria-describedby={id}
            tabIndex={0}
            aria-activedescendant={active !== null ? id + '-' + active : undefined}
            onPointerMove={(e) => {
              if (e.pointerType !== 'touch') point(at(e))
            }}
            onPointerDown={(e) => {
              if (e.isPrimary && e.button === 0) point(at(e))
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') point(null)
            }}
            onPointerCancel={() => point(null)}
            onClick={(e) => {
              const index = e.detail ? at(e) : (active ?? first)
              point(index)
              commit(index)
            }}
            onBlur={() => point(null)}
            onFocus={(e) => {
              if (e.currentTarget.matches(':focus-visible')) point(selected ?? first)
            }}
            onKeyDown={(e) => {
              if (e.ctrlKey || e.metaKey || e.altKey) return
              if (e.key === 'Escape') point(null)
              else if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault()
                const index = active ?? first
                point(index)
                commit(index)
              } else if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(e.key)) {
                e.preventDefault()
                navigate(e.key)
              }
            }}
          >
            {children({ active, selected })}
            <div className="yuani-chart-options">
              {items.map(
                (item, i) =>
                  !item.disabled && (
                    <div id={id + '-' + i} key={i} role="option" aria-selected={selected === i}>
                      {item.label + '，' + item.rows.map((row) => row.name + ' ' + row.value).join('，')}
                    </div>
                  ),
              )}
            </div>
            {options.tooltip !== false && focus !== null && <ChartTip item={items[focus]} />}
          </div>
          {legend}
        </>
      )}
    </div>
  )
}
