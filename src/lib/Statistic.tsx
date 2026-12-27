import { useYuaniLocale } from './localeContext.ts'
import { reducedMotion } from './motion.ts'
import {
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from 'react'

export type StatisticProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'title' | 'prefix'> & {
  value: number
  title?: ReactNode
  prefix?: ReactNode
  suffix?: ReactNode
  precision?: number
  locale?: string
  grouping?: boolean
  formatter?: (value: number) => ReactNode
  valueStyle?: CSSProperties
  animated?: boolean
  /** Duration in milliseconds. Initial render always shows the supplied value. */
  duration?: number
}

function fractionDigits(value: number, precision?: number) {
  if (precision !== undefined && Number.isFinite(precision))
    return Math.min(20, Math.max(0, Math.floor(precision)))
  const [coefficient, power = '0'] = String(value).split('e')
  const places = coefficient.split('.')[1]?.length ?? 0
  return Math.min(20, Math.max(0, places - Number(power)))
}

function useTween(value: number, duration: number, host: { current: Element | null }) {
  const [display, update] = useState(value)
  const last = useRef(value)
  useLayoutEffect(() => {
    const start = last.current
    if (Object.is(start, value)) return
    function paint(n: number) {
      last.current = n
      update(n)
    }
    if (!Number.isFinite(value) || !Number.isFinite(start) || !Number.isFinite(duration) || duration <= 0) {
      paint(value)
      return
    }
    if (reducedMotion(host.current)) {
      paint(value)
      return
    }
    // Interruptions continue from the currently displayed number, never the previous target.
    const origin = performance.now()
    let frame = requestAnimationFrame(tick)
    function tick(now: number) {
      const t = Math.max(0, (now - origin) / duration)
      if (reducedMotion(host.current) || t >= 1) {
        paint(value)
        return
      }
      const weight = (1 - t) ** 3
      paint(start * weight + value * (1 - weight))
      frame = requestAnimationFrame(tick)
    }
    return () => cancelAnimationFrame(frame)
  }, [value, duration])
  return display
}

export function Statistic({
  value,
  title,
  prefix,
  suffix,
  precision,
  locale: localeProp,
  grouping = true,
  formatter,
  valueStyle,
  animated = true,
  duration = 620,
  className,
  ...props
}: StatisticProps) {
  const { name } = useYuaniLocale()
  const locale = localeProp ?? name
  const id = useId()
  const hasTitle = title != null && title !== false
  const host = useRef<HTMLDivElement>(null)
  const display = useTween(value, animated ? duration : 0, host)
  const digits = fractionDigits(value, precision)
  const format = useMemo(() => {
    const options = { minimumFractionDigits: digits, maximumFractionDigits: digits, useGrouping: grouping }
    try {
      return new Intl.NumberFormat(locale, options)
    } catch {
      return new Intl.NumberFormat('zh-CN', options)
    }
  }, [locale, grouping, digits])
  const label = !Number.isFinite(display) ? '—' : formatter ? formatter(display) : format.format(display)
  return (
    <div {...props} className={['yuani-statistic', className].filter(Boolean).join(' ')}>
      {hasTitle && (
        <div id={id} className="yuani-statistic-title">
          {title}
        </div>
      )}
      <div
        ref={host}
        role="status"
        aria-atomic="true"
        aria-labelledby={hasTitle ? id : undefined}
        aria-busy={!Object.is(display, value) || undefined}
        className="yuani-statistic-value"
        style={valueStyle}
      >
        {prefix != null && prefix !== false && <span className="yuani-statistic-prefix">{prefix}</span>}
        <span className="yuani-statistic-number">{label}</span>
        {suffix != null && suffix !== false && <span className="yuani-statistic-suffix">{suffix}</span>}
      </div>
    </div>
  )
}
