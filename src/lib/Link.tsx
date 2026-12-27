import type { ComponentPropsWithRef } from 'react'

export type LinkProps = ComponentPropsWithRef<'a'> & {
  tone?: 'primary' | 'muted' | 'default' | 'danger'
  underline?: 'hover' | 'always' | 'none'
  disabled?: boolean
}

export function Link({
  tone = 'primary',
  underline = 'hover',
  disabled = false,
  className,
  href,
  role,
  tabIndex,
  target,
  rel,
  onClick,
  onAuxClick,
  ...props
}: LinkProps) {
  const inactive = disabled || props['aria-disabled'] === true || props['aria-disabled'] === 'true'
  const relations =
    target?.toLowerCase() === '_blank'
      ? [
          ...new Set([
            ...(rel || '').split(/\s+/).filter((v) => v && v.toLowerCase() !== 'opener'),
            'noopener',
          ]),
        ].join(' ')
      : rel
  return (
    <a
      {...props}
      className={['yuani-link', className].filter(Boolean).join(' ')}
      href={inactive ? undefined : href}
      target={target}
      rel={relations}
      role={role ?? (inactive ? 'link' : undefined)}
      aria-disabled={inactive || undefined}
      tabIndex={inactive ? -1 : tabIndex}
      data-tone={tone}
      data-underline={underline}
      onClick={
        inactive
          ? (e) => {
              e.preventDefault()
              e.stopPropagation()
            }
          : onClick
      }
      onAuxClick={
        inactive
          ? (e) => {
              e.preventDefault()
              e.stopPropagation()
            }
          : onAuxClick
      }
    />
  )
}
