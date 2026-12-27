import type { CSSProperties, ReactNode } from 'react'

export type SkeletonProps = {
  loading?: boolean
  variant?: 'text' | 'circle' | 'rect'
  lines?: number
  width?: CSSProperties['width']
  height?: CSSProperties['height']
  animated?: boolean
  children?: ReactNode
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

// Use a single label for a group of placeholders. Decorative shapes stay silent.
export function Skeleton({
  loading = true,
  variant = 'text',
  lines = 3,
  width,
  height,
  animated = true,
  children,
  className,
  style,
  'aria-label': label,
}: SkeletonProps) {
  const count =
    variant === 'text' && Number.isFinite(lines) ? Math.min(30, Math.max(1, Math.floor(lines))) : 1
  const circle = variant === 'circle'
  return (
    <div
      className={['yuani-skeleton', className].filter(Boolean).join(' ')}
      data-variant={loading ? variant : undefined}
      data-animated={animated || undefined}
      aria-busy={loading}
      role={loading && label ? 'status' : undefined}
      aria-label={loading ? label : undefined}
      aria-hidden={(loading && !label) || undefined}
      style={{ width: loading && circle ? (width ?? height ?? 44) : width, ...style }}
    >
      {loading ? (
        Array.from({ length: count }, (_, i) => (
          <span key={i} className="yuani-skeleton-piece" style={{ height: circle ? undefined : height }} />
        ))
      ) : (
        <div className="yuani-skeleton-content">{children}</div>
      )}
    </div>
  )
}
