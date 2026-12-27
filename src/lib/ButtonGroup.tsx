import type { ComponentPropsWithRef } from 'react'

export type ButtonGroupProps = ComponentPropsWithRef<'fieldset'> & {
  direction?: 'horizontal' | 'vertical'
  block?: boolean
}

export function ButtonGroup({
  direction = 'horizontal',
  block = false,
  className,
  onKeyDown,
  ...props
}: ButtonGroupProps) {
  return (
    <fieldset
      {...props}
      className={['yuani-button-group', className].filter(Boolean).join(' ')}
      data-direction={direction}
      data-block={block || undefined}
      onKeyDown={(event) => {
        onKeyDown?.(event)
        if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
        const root = event.currentTarget
        const vertical = direction === 'vertical'
        const rtl = !vertical && getComputedStyle(root).direction === 'rtl'
        const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
        const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
        if (![prev, next, 'Home', 'End'].includes(event.key)) return
        const buttons = Array.from(
          root.querySelectorAll<HTMLButtonElement>(':scope > button:enabled'),
        ).filter(
          (b) =>
            b.getClientRects().length &&
            b.getAttribute('aria-disabled') !== 'true' &&
            getComputedStyle(b).visibility !== 'hidden',
        )
        const at = buttons.findIndex((b) => b === event.target)
        if (at < 0) return
        event.preventDefault()
        const n = buttons.length
        buttons[
          event.key === 'Home'
            ? 0
            : event.key === 'End'
              ? n - 1
              : (at + (event.key === prev ? -1 : 1) + n) % n
        ].focus()
      }}
    />
  )
}
