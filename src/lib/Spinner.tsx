import { useEffect, useState, type ComponentPropsWithRef } from 'react'

export type SpinnerProps = Omit<ComponentPropsWithRef<'span'>, 'role' | 'children'> & {
  active?: boolean
  delay?: number
  variant?: 'ring' | 'dots' | 'bars'
  size?: number
  label?: string
  tone?: 'primary' | 'inherit'
}

export function Spinner({
  active = true,
  delay = 0,
  variant = 'ring',
  size = 22,
  label,
  tone = 'primary',
  className,
  'aria-label': ariaLabel,
  ...props
}: SpinnerProps) {
  const wait = Number.isFinite(delay) ? Math.min(2147483647, Math.max(0, delay)) : 0
  const diameter = Number.isFinite(size) ? Math.min(128, Math.max(12, size)) : 22
  const [elapsed, setElapsed] = useState(false)
  useEffect(() => {
    setElapsed(false)
    if (!active || !wait) return
    const id = setTimeout(() => setElapsed(true), wait)
    return () => clearTimeout(id)
  }, [active, wait])
  if (!active || (wait && !elapsed)) return null
  const ring = variant === 'ring'
  return (
    <span
      {...props}
      role="status"
      aria-atomic="true"
      aria-label={ariaLabel ?? (label || props['aria-labelledby'] ? undefined : '加载中')}
      className={['yuani-spinner', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-tone={tone}
    >
      <svg
        key={variant}
        width={ring ? diameter : diameter * 1.5}
        height={diameter}
        viewBox={ring ? '0 0 24 24' : '0 0 36 24'}
        aria-hidden
        fill="currentColor"
      >
        {ring ? (
          <g fill="none" stroke="currentColor" strokeWidth="2.6">
            <circle cx="12" cy="12" r="9" opacity=".17" />
            <circle
              className="yuani-spinner-arc"
              cx="12"
              cy="12"
              r="9"
              pathLength="100"
              strokeDasharray="32 68"
              strokeLinecap="round"
            />
          </g>
        ) : variant === 'dots' ? (
          [6, 18, 30].map((cx) => <circle key={cx} cx={cx} cy="12" r="4.2" />)
        ) : (
          [4, 11, 18, 25, 32].map((x, i) => (
            <rect key={x} x={x - 2} y={i % 2 ? 5 : 2} width="4" height={i % 2 ? 14 : 20} rx="2" />
          ))
        )}
      </svg>
      {label && <span>{label}</span>}
    </span>
  )
}
