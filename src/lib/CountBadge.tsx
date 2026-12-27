import type { ComponentPropsWithRef } from 'react'

export type CountBadgeProps = ComponentPropsWithRef<'span'> & {
  count?: number
  max?: number
  dot?: boolean
  showZero?: boolean
  tone?: 'danger' | 'primary' | 'success' | 'warning' | 'neutral'
}
export function CountBadge({
  count = 0,
  max = 99,
  dot = false,
  showZero = false,
  tone = 'danger',
  children,
  className,
  'aria-label': label,
  ...props
}: CountBadgeProps) {
  const total = Number.isFinite(count) ? Math.max(0, Math.floor(count)) : 0
  const limit = Number.isFinite(max) && max >= 1 ? Math.floor(max) : 99
  const visible = dot || total > 0 || showZero
  const number = total > limit ? limit + '+' : String(total)
  return (
    <span
      {...props}
      className={['yuani-count', className].filter(Boolean).join(' ')}
      data-tone={tone}
      data-attached={children != null || undefined}
    >
      {children}
      <span
        role="status"
        aria-atomic="true"
        className="yuani-count-status"
        data-dot={dot || undefined}
        data-visible={visible || undefined}
      >
        {visible && <span className="yuani-count-label">{label ?? (dot ? '有新消息' : String(total))}</span>}
        <span key={dot ? 'dot' : number} aria-hidden className="yuani-count-number">
          {dot ? null : number}
        </span>
      </span>
    </span>
  )
}
