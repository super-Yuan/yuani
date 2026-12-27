import type { ComponentPropsWithRef } from 'react'
export type DividerProps = Omit<ComponentPropsWithRef<'div'>, 'role' | 'aria-orientation'> & {
  orientation?: 'horizontal' | 'vertical'
  align?: 'start' | 'center' | 'end'
  variant?: 'solid' | 'dashed' | 'dotted'
  spacing?: number
}
export function Divider({
  orientation = 'horizontal',
  align = 'center',
  variant = 'solid',
  spacing = 0,
  children,
  style,
  className,
  'aria-label': label,
  ...props
}: DividerProps) {
  const vertical = orientation === 'vertical'
  const margin = Number.isFinite(spacing) ? Math.max(0, spacing) : 0
  const named = !vertical && children != null && children !== false && children !== ''
  return (
    <div
      {...props}
      role="separator"
      aria-orientation={orientation}
      aria-label={label ?? (named && typeof children === 'string' ? children : undefined)}
      className={['yuani-divider', className].filter(Boolean).join(' ')}
      data-align={named ? align : undefined}
      data-variant={variant}
      style={{ ...(vertical ? { marginInline: margin } : { marginBlock: margin }), ...style }}
    >
      {named && <span>{children}</span>}
    </div>
  )
}
