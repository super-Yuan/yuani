import { reducedMotion } from './motion.ts'
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type RefObject,
  type KeyboardEvent,
} from 'react'

type Container = RefObject<HTMLElement | null>
export type AnchorItem = { id: string; label: string }
export type AnchorProps = Omit<ComponentPropsWithRef<'nav'>, 'children' | 'onChange'> & {
  items: readonly AnchorItem[]
  container?: Container
  direction?: 'horizontal' | 'vertical'
  offset?: number
  onChange?: (id: string) => void
}

// Both navigation controls move only the supplied viewport. scrollIntoView would also move its ancestors.
export function scrollRegion(root: HTMLElement | null, top: number, focus?: HTMLElement, source?: Element) {
  if (focus) {
    const temporary = !focus.hasAttribute('tabindex') && focus.tabIndex < 0
    if (temporary) focus.setAttribute('tabindex', '-1')
    focus.focus({ preventScroll: true })
    if (temporary) {
      const restore = () => {
        if (focus.getAttribute('tabindex') === '-1') focus.removeAttribute('tabindex')
      }
      if (document.activeElement === focus) focus.addEventListener('blur', restore, { once: true })
      else restore()
    }
  }
  const behavior = reducedMotion(source ?? root ?? focus) ? 'instant' : 'smooth'
  const target = root ?? window
  target.scrollTo({ top: Math.max(0, top), behavior })
}

export function followScroll(
  root: HTMLElement | null,
  update: (top: number, range: number) => void,
  sections: readonly Element[] = [],
) {
  const target = root ?? window
  const box = root ?? document.documentElement
  let frame = 0
  function measure() {
    frame = 0
    update(
      Math.max(0, root ? root.scrollTop : window.scrollY),
      Math.max(0, box.scrollHeight - box.clientHeight),
    )
  }
  function schedule() {
    if (!frame) frame = window.requestAnimationFrame(measure)
  }
  const sizes = new ResizeObserver(schedule)
  sizes.observe(root ?? document.body)
  sections.forEach((node) => sizes.observe(node))
  target.addEventListener('scroll', schedule, { passive: true })
  window.addEventListener('resize', schedule)
  measure()
  return () => {
    sizes.disconnect()
    target.removeEventListener('scroll', schedule)
    window.removeEventListener('resize', schedule)
    window.cancelAnimationFrame(frame)
  }
}

function distance(node: HTMLElement, root: HTMLElement | null) {
  return node.getBoundingClientRect().top - (root ? root.getBoundingClientRect().top + root.clientTop : 0)
}

export function Anchor({
  items,
  container,
  direction = 'horizontal',
  offset = 0,
  onChange,
  className,
  'aria-label': label,
  ...props
}: AnchorProps) {
  const list = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(items[0]?.id)
  const selected = items.some((item) => item.id === active) ? active : items[0]?.id
  const vertical = direction === 'vertical'
  const gap = Number.isFinite(offset) ? Math.max(0, offset) : 0
  const previous = useRef(selected)
  const pinned = useRef<{ top: number; id: string } | null>(null)
  useEffect(() => {
    if (previous.current === selected) return
    previous.current = selected
    if (selected !== undefined) onChange?.(selected)
  }, [selected, onChange])

  // Wait until sibling refs have attached before reading the scroll container.
  useEffect(() => {
    const root = container?.current ?? null
    if (container && !root) return
    const sections = items.flatMap((item) => {
      const node = document.getElementById(item.id)
      return node && (!root || root.contains(node)) ? [node] : []
    })
    if (!sections.length) return
    return followScroll(
      root,
      (top, range) => {
        let current = sections[0]
        for (const node of sections) {
          if (distance(node, root) <= gap + 1) current = node
        }
        if (range > 0 && top >= range - 1) current = sections[sections.length - 1]
        // Several short final sections may all clamp to the same scroll position.
        const pin = pinned.current
        if (pin && Math.abs(top - pin.top) <= 1)
          current = sections.find((node) => node.id === pin.id) ?? current
        else if (pin && previous.current === pin.id) pinned.current = null
        setActive(current.id)
      },
      sections,
    )
  }, [container, items, gap])

  useLayoutEffect(() => {
    const bar = list.current!
    const link = bar.querySelector<HTMLElement>('[aria-current]')
    if (!link) return
    function align() {
      if (!link || !bar.clientWidth) return
      const start = vertical ? link.offsetTop : link.offsetLeft
      const length = vertical ? link.offsetHeight : link.offsetWidth
      bar.style.setProperty('--yuani-anchor-start', start + 'px')
      bar.style.setProperty('--yuani-anchor-size', length + 'px')
      bar.dataset.aligned = ''
      if (!vertical) {
        const delta = link.getBoundingClientRect().left - bar.getBoundingClientRect().left
        if (delta < 0) bar.scrollLeft += delta
        else if (delta + length > bar.clientWidth) bar.scrollLeft += delta + length - bar.clientWidth
      }
    }
    const sizes = new ResizeObserver(align)
    sizes.observe(bar)
    for (const item of bar.children) sizes.observe(item)
    align()
    return () => sizes.disconnect()
  }, [selected, vertical, items])

  function navigate(e: KeyboardEvent<HTMLAnchorElement>, index: number) {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    const rtl = getComputedStyle(list.current!).direction === 'rtl'
    const next = vertical ? 'ArrowDown' : rtl ? 'ArrowLeft' : 'ArrowRight'
    const prev = vertical ? 'ArrowUp' : rtl ? 'ArrowRight' : 'ArrowLeft'
    let to
    switch (e.key) {
      case 'Home':
        to = 0
        break
      case 'End':
        to = items.length - 1
        break
      case next:
        to = (index + 1) % items.length
        break
      case prev:
        to = (index + items.length - 1) % items.length
        break
      default:
        return
    }
    e.preventDefault()
    list.current!.querySelectorAll('a')[to].focus()
  }

  return (
    <nav
      {...props}
      aria-label={label ?? (props['aria-labelledby'] ? undefined : '页内导航')}
      className={['yuani-anchor', className].filter(Boolean).join(' ')}
      data-direction={direction}
    >
      <div ref={list} className="yuani-anchor-list">
        {items.map(({ id, label }, index) => (
          <a
            key={id}
            href={'#' + encodeURIComponent(id)}
            aria-current={selected === id ? 'location' : undefined}
            onKeyDown={(e) => navigate(e, index)}
            onClick={(e) => {
              e.preventDefault()
              const node = document.getElementById(id)
              const root = container?.current ?? null
              if (!node || (container && !root?.contains(node))) return
              const box = root ?? document.documentElement
              const top = Math.max(
                0,
                Math.min(
                  box.scrollHeight - box.clientHeight,
                  (root ? root.scrollTop : window.scrollY) + distance(node, root) - gap,
                ),
              )
              pinned.current = { id, top }
              if (Math.abs(top - (root ? root.scrollTop : window.scrollY)) <= 1) setActive(id)
              scrollRegion(root, top, e.detail === 0 ? node : undefined, e.currentTarget)
            }}
          >
            {label}
          </a>
        ))}
      </div>
    </nav>
  )
}
