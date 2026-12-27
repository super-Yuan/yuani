import { useId, useRef, useState, type ComponentPropsWithRef, type ReactNode } from 'react'

export type SplitterProps = Omit<ComponentPropsWithRef<'div'>, 'defaultValue' | 'onChange' | 'children'> & {
  children: readonly [ReactNode, ReactNode]
  direction?: 'horizontal' | 'vertical'
  min?: number
  max?: number
  value?: number
  defaultValue?: number
  onChange?: (percent: number) => void
  disabled?: boolean
}

function percentage(n: number, fallback: number) {
  return Number.isFinite(n) ? Math.max(0, Math.min(n, 100)) : fallback
}

export function Splitter({
  children,
  direction = 'horizontal',
  min = 10,
  max = 90,
  value,
  defaultValue = 50,
  onChange,
  disabled,
  className,
  style,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  'aria-describedby': describedBy,
  ...props
}: SplitterProps) {
  const id = useId()
  const [local, resize] = useState(defaultValue)
  const [dragging, drag] = useState(false)
  const pointer = useRef<{ id: number; start: number; ratio: number; scale: number } | undefined>(undefined)
  const column = direction === 'vertical'
  const low = percentage(min, 10),
    high = Math.max(low, percentage(max, 90))
  const clamp = (n: number) => Math.min(high, Math.max(low, percentage(n, 50)))
  const current = clamp(value ?? local)
  const locked = disabled || low === high

  function commit(n: number) {
    const next = clamp(n)
    if (locked || current === next) return
    if (value === undefined) resize(next)
    onChange?.(next)
  }

  const tracks = 'minmax(0,' + current + 'fr) 20px minmax(0,' + (100 - current) + 'fr)'
  return (
    <div
      {...props}
      className={['yuani-splitter', className].filter(Boolean).join(' ')}
      data-direction={direction}
      data-dragging={dragging || undefined}
      style={{ ...(column ? { gridTemplateRows: tracks } : { gridTemplateColumns: tracks }), ...style }}
    >
      <div id={id + '-first'} className="yuani-split-pane">
        {children[0]}
      </div>
      <div
        className="yuani-split-handle"
        role="separator"
        tabIndex={locked ? -1 : 0}
        aria-orientation={column ? 'horizontal' : 'vertical'}
        aria-label={label ?? (labelledBy ? undefined : '调整面板比例')}
        aria-labelledby={labelledBy}
        aria-describedby={describedBy}
        aria-controls={id + '-first'}
        aria-valuemin={low}
        aria-valuemax={high}
        aria-valuenow={current}
        aria-valuetext={current + '%'}
        aria-disabled={locked || undefined}
        onDoubleClick={() => commit(defaultValue)}
        onPointerDown={(event) => {
          if (locked || !event.isPrimary || event.button !== 0) return
          const handle = event.currentTarget
          const before = handle.previousElementSibling!.getBoundingClientRect()
          const after = handle.nextElementSibling!.getBoundingClientRect()
          const size = column ? before.height + after.height : before.width + after.width
          if (!size) return
          const rtl = !column && getComputedStyle(handle).direction === 'rtl'
          handle.focus({ preventScroll: true })
          handle.setPointerCapture(event.pointerId)
          pointer.current = {
            id: event.pointerId,
            start: column ? event.clientY : event.clientX,
            ratio: current,
            scale: (rtl ? -100 : 100) / size,
          }
          drag(true)
        }}
        onPointerMove={(event) => {
          const p = pointer.current
          if (!p || event.pointerId !== p.id) return
          const pos = column ? event.clientY : event.clientX
          commit(Math.round(p.ratio + (pos - p.start) * p.scale))
        }}
        onLostPointerCapture={(event) => {
          if (pointer.current?.id !== event.pointerId) return
          pointer.current = undefined
          drag(false)
        }}
        onKeyDown={(event) => {
          if (locked || event.altKey || event.ctrlKey || event.metaKey) return
          const rtl = !column && getComputedStyle(event.currentTarget).direction === 'rtl'
          const step = event.shiftKey ? 10 : 1
          const dec = column ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
          const inc = column ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
          const next =
            event.key === dec
              ? current - step
              : event.key === inc
                ? current + step
                : event.key === 'Home'
                  ? low
                  : event.key === 'End'
                    ? high
                    : event.key === 'Enter'
                      ? defaultValue
                      : undefined
          if (next === undefined) return
          event.preventDefault()
          commit(next)
        }}
      >
        <span aria-hidden />
      </div>
      <div className="yuani-split-pane">{children[1]}</div>
    </div>
  )
}
