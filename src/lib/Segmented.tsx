import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'

export type SegmentedOption = {
  value: string
  label: string
  icon?: ReactNode
  disabled?: boolean
}
export type SegmentedProps = Pick<
  ComponentPropsWithoutRef<'div'>,
  'className' | 'style' | 'id' | 'dir' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  options: readonly (string | SegmentedOption)[]
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  orientation?: 'horizontal' | 'vertical'
  size?: 'small' | 'medium' | 'large'
  shape?: 'default' | 'round'
  iconOnly?: boolean
  readOnly?: boolean
  loading?: boolean
  block?: boolean
  disabled?: boolean
  name?: string
  form?: string
}

export function Segmented({
  options,
  value,
  defaultValue,
  onChange,
  orientation = 'horizontal',
  size = 'medium',
  shape,
  iconOnly,
  readOnly,
  loading,
  block,
  disabled,
  name,
  form,
  className,
  ...props
}: SegmentedProps) {
  const [local, setLocal] = useState(defaultValue)
  const root = useRef<HTMLDivElement>(null)
  const locked = disabled || readOnly || loading
  const items = options.map<SegmentedOption>((option) =>
    typeof option === 'string' ? { value: option, label: option } : option,
  )
  const enabled = items.flatMap((item, i) => (item.disabled ? [] : [i]))
  const selected = enabled.find((index) => items[index].value === (value ?? local)) ?? enabled[0]
  const current = items[selected]?.value

  useLayoutEffect(() => {
    const owner = root.current!.querySelector('button')?.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (!event.defaultPrevented && root.current) setLocal(defaultValue)
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form, items.length])

  // Read offsets in the scroll container so switching never scrolls the surrounding page.
  useLayoutEffect(() => {
    const node = root.current!
    const parts = node.querySelectorAll<HTMLButtonElement>(':scope > button')
    const active = parts[selected]
    if (!active) {
      node.removeAttribute('data-ready')
      return
    }
    function align() {
      const width = node.clientWidth
      if (!width || !node.clientHeight) return
      const x = active.offsetLeft
      const w = active.offsetWidth
      node.style.setProperty('--yuani-segment-x', x + 'px')
      node.style.setProperty('--yuani-segment-width', w + 'px')
      node.style.setProperty('--yuani-segment-y', active.offsetTop + 'px')
      node.style.setProperty('--yuani-segment-height', active.offsetHeight + 'px')
      if (orientation === 'vertical') {
        const top = active.offsetTop - node.scrollTop
        const end = top + active.offsetHeight - node.clientHeight
        if (top < 4) node.scrollTop += top - 4
        else if (end > -4) node.scrollTop += end + 4
      }
      const left = x - node.scrollLeft
      if (left < 4) node.scrollLeft += left - 4
      else if (left + w > width - 4) node.scrollLeft += left + w - width + 4
      node.dataset.ready = ''
    }
    // Class/style changes can move buttons without triggering ResizeObserver.
    align()
    const observer = new ResizeObserver(align)
    observer.observe(node)
    parts.forEach((button) => observer.observe(button))
    return () => observer.disconnect()
  }, [current, selected, options, block, orientation, size, iconOnly, props.dir, className, props.style])

  function choose(index: number) {
    if (locked || items[index].disabled || selected === index) return
    const next = items[index].value
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }

  function move(event: KeyboardEvent<HTMLButtonElement>, from: number) {
    if (event.ctrlKey || event.altKey || event.metaKey || locked) return
    const pos = enabled.indexOf(from)
    if (pos < 0) return
    let next: number
    switch (event.key) {
      case 'Home':
        next = enabled[0]
        break
      case 'End':
        next = enabled[enabled.length - 1]
        break
      case 'ArrowUp':
      case 'ArrowDown':
      case 'ArrowLeft':
      case 'ArrowRight': {
        const rtl = getComputedStyle(root.current!).direction === 'rtl'
        const forward = event.key === 'ArrowDown' || event.key === (rtl ? 'ArrowLeft' : 'ArrowRight')
        next = enabled[(pos + (forward ? 1 : -1) + enabled.length) % enabled.length]
        break
      }
      default:
        return
    }
    event.preventDefault()
    const button = root.current!.querySelectorAll<HTMLButtonElement>(':scope > button')[next]
    button.focus({ preventScroll: true })
    choose(next)
  }

  return (
    <div
      {...props}
      ref={root}
      role="radiogroup"
      aria-orientation={orientation}
      aria-readonly={readOnly}
      aria-disabled={disabled || loading}
      aria-busy={loading}
      className={['yuani-segmented', className].filter(Boolean).join(' ')}
      data-block={block || undefined}
      data-size={size}
      data-shape={shape}
    >
      {items.map((item, index) => (
        <button
          type="button"
          key={item.value}
          form={form}
          role="radio"
          aria-label={iconOnly && item.icon != null ? item.label : undefined}
          aria-disabled={loading || undefined}
          aria-checked={index === selected}
          disabled={disabled || item.disabled}
          tabIndex={index === selected ? 0 : -1}
          onClick={() => choose(index)}
          onKeyDown={(event) => move(event, index)}
        >
          {item.icon != null && <span aria-hidden>{item.icon}</span>}
          {(!iconOnly || item.icon == null) && item.label}
        </button>
      ))}
      {name && current !== undefined && (
        <input type="hidden" name={name} form={form} value={current} disabled={disabled} />
      )}
    </div>
  )
}
