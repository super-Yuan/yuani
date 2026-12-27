import type { ComponentPropsWithRef } from 'react'

export type ProgressProps = Omit<ComponentPropsWithRef<'div'>, 'children' | 'role'> & {
  value?: number
  max?: number
  mode?: 'line' | 'circle' | 'dashboard'
  variant?: 'line' | 'circle'
  tone?: 'primary' | 'success' | 'warning' | 'danger'
  showLabel?: boolean
}

// A 270° arc of radius 44, leaving an opening below the label.
const dashboardPath = 'M18.887 81.113 A44 44 0 1 1 81.113 81.113'

export function Progress({
  value,
  max = 100,
  variant = 'line',
  mode = variant,
  tone = 'primary',
  showLabel = true,
  className,
  'aria-label': label,
  ...props
}: ProgressProps) {
  const limit = Number.isFinite(max) && max > 0 ? max : 100
  const current =
    value === undefined || !Number.isFinite(value) ? undefined : Math.max(0, Math.min(limit, value))
  const ratio = current === undefined ? undefined : current / limit
  const stroke = {
    className: 'yuani-progress-stroke',
    pathLength: 100,
    strokeDasharray: 100,
    strokeLinecap: ratio === 0 ? 'butt' : 'round',
    strokeDashoffset: 100 - (ratio ?? 0.3) * 100,
  } as const
  const percent =
    ratio === undefined ? '进行中' : (ratio === 1 ? 100 : Math.min(99, Math.round(ratio * 100))) + '%'
  return (
    <div
      {...props}
      role="progressbar"
      aria-label={label ?? (props['aria-labelledby'] ? undefined : '进度')}
      aria-valuemin={0}
      aria-valuemax={limit}
      aria-valuenow={current}
      className={['yuani-progress', className].filter(Boolean).join(' ')}
      data-variant={mode}
      data-tone={tone}
      data-indeterminate={ratio === undefined || undefined}
    >
      {mode === 'dashboard' ? (
        <svg viewBox="0 0 100 88" aria-hidden fill="none" strokeWidth="8">
          <path d={dashboardPath} className="yuani-progress-track" strokeLinecap="round" />
          <path d={dashboardPath} {...stroke} />
        </svg>
      ) : mode === 'circle' ? (
        <svg viewBox="0 0 100 100" aria-hidden fill="none" strokeWidth="8">
          <circle cx="50" cy="50" r="44" className="yuani-progress-track" />
          <circle cx="50" cy="50" r="44" {...stroke} />
        </svg>
      ) : (
        <span className="yuani-progress-track" aria-hidden>
          <span
            className="yuani-progress-fill"
            style={{ transform: ratio === undefined ? undefined : 'scaleX(' + ratio + ')' }}
          />
        </span>
      )}
      {showLabel && (
        <span className="yuani-progress-text" aria-hidden>
          {percent}
        </span>
      )}
    </div>
  )
}
