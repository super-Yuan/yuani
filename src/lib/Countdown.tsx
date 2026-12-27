import { useLayoutEffect, useRef, useState, type ComponentPropsWithoutRef } from 'react'

export type CountdownProps = Pick<
  ComponentPropsWithoutRef<'span'>,
  'id' | 'className' | 'style' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  /** Seconds. A new duration or React key starts a fresh countdown. */
  duration: number
  running?: boolean
  format?: 'mm:ss' | 'hh:mm:ss' | 'seconds'
  onTick?: (remaining: number) => void
  onFinish?: () => void
}

function clock(seconds: number, format: CountdownProps['format']) {
  if (format === 'seconds') return String(seconds)
  const minutes = Math.floor(seconds / 60)
  const parts =
    format === 'hh:mm:ss' ? [Math.floor(minutes / 60), minutes % 60, seconds % 60] : [minutes, seconds % 60]
  return parts.map((value) => String(value).padStart(2, '0')).join(':')
}

export function Countdown({ duration, ...props }: CountdownProps) {
  const seconds = Number.isFinite(duration)
    ? Math.min(Math.max(0, duration), Math.floor(Number.MAX_SAFE_INTEGER / 1000))
    : 0
  return <Timer key={seconds} duration={seconds} {...props} />
}

function Timer({
  duration,
  running = true,
  format = 'mm:ss',
  onTick,
  onFinish,
  className,
  ...props
}: CountdownProps) {
  const [remaining, update] = useState(Math.ceil(duration))
  const paused = useRef(duration * 1000)
  const last = useRef(Math.ceil(duration))
  const callbacks = useRef({ onTick, onFinish })
  useLayoutEffect(() => {
    callbacks.current = { onTick, onFinish }
  }, [onTick, onFinish])

  useLayoutEffect(() => {
    if (!running || !last.current) return
    // Recalculate from one deadline. A suspended tab can skip seconds without accumulating drift.
    const end = Date.now() + paused.current
    let timer: ReturnType<typeof setTimeout>
    function refresh() {
      clearTimeout(timer)
      const ms = Math.max(0, Math.min(end - Date.now(), duration * 1000))
      const next = Math.ceil(ms / 1000)
      if (next > 0) timer = setTimeout(refresh, Math.max(1, Math.ceil(ms - (next - 1) * 1000)))
      else document.removeEventListener('visibilitychange', refresh)
      if (last.current === next) return
      last.current = next
      update(next)
      callbacks.current.onTick?.(next)
      if (next === 0) callbacks.current.onFinish?.()
    }
    document.addEventListener('visibilitychange', refresh)
    refresh()
    return () => {
      clearTimeout(timer)
      paused.current = Math.max(0, end - Date.now())
      document.removeEventListener('visibilitychange', refresh)
    }
  }, [running, duration])

  const label = clock(remaining, format)
  return (
    <span
      {...props}
      role="timer"
      className={['yuani-countdown', className].filter(Boolean).join(' ')}
      data-running={(running && remaining > 0) || undefined}
      data-finished={remaining === 0 || undefined}
    >
      <span className="yuani-countdown-label">
        {label}
        {format === 'seconds' ? ' 秒' : ''}
      </span>
      <span aria-hidden className="yuani-countdown-clock" dir="ltr">
        {Array.from(label, (digit, index) => (
          <span key={label.length - index} className="yuani-countdown-cell">
            <span key={digit}>{digit}</span>
          </span>
        ))}
      </span>
    </span>
  )
}
