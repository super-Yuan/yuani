import { useImperativeHandle, useLayoutEffect, useRef, useState, type ComponentPropsWithRef } from 'react'
import { followScroll } from './Anchor.tsx'

export type AffixProps = Omit<ComponentPropsWithRef<'div'>, 'onChange'> & {
  edge?: 'top' | 'bottom'
  offset?: number
  onChange?: (pinned: boolean) => void
}

// Match the scroll mechanism used by position: sticky, including overflow: hidden.
function scrollParent(element: HTMLElement) {
  for (let node = element.parentElement; node && node !== document.body; node = node.parentElement) {
    if (/^(auto|scroll|hidden|overlay)$/.test(getComputedStyle(node).overflowY)) return node
  }
  return null
}

export function Affix({ edge = 'top', offset = 0, onChange, className, style, ref, ...props }: AffixProps) {
  const element = useRef<HTMLDivElement>(null)
  const previous = useRef(false)
  const [pinned, setPinned] = useState(false)
  const callback = useRef(onChange)
  const gap = Number.isFinite(offset) ? Math.max(0, offset) : 0
  useImperativeHandle(ref, () => element.current!, [])
  useLayoutEffect(() => {
    callback.current = onChange
  }, [onChange])
  useLayoutEffect(() => {
    const node = element.current!
    const root = scrollParent(node)
    const bottom = edge === 'bottom'
    // CSS keeps the node in flow. JS only tracks the visual state and emits changes.
    return followScroll(
      root,
      (top, range) => {
        const rect = node.getBoundingClientRect()
        const start = root ? root.getBoundingClientRect().top + root.clientTop : 0
        const end = start + (root ?? document.documentElement).clientHeight
        const distance = bottom ? end - rect.bottom : rect.top - start
        const displaced = bottom ? top < range - 0.5 : top > 0.5
        const next = rect.height > 0 && displaced && Math.abs(distance - gap) < 1
        if (next === previous.current) return
        previous.current = next
        setPinned(next)
        callback.current?.(next)
      },
      node.parentElement ? [node, node.parentElement] : [node],
    )
  }, [edge, gap])

  return (
    <div
      {...props}
      ref={element}
      className={['yuani-affix', className].filter(Boolean).join(' ')}
      data-edge={edge}
      data-pinned={pinned || undefined}
      style={{ ...style, [edge]: gap }}
    />
  )
}
