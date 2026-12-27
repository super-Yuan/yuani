import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type RefObject,
} from 'react'

export type ScrollbarProps = Omit<ComponentPropsWithRef<'div'>, 'role'> & {
  axis?: 'vertical' | 'horizontal' | 'both'
  height?: number | string
}

type TrackProps = {
  horizontal?: boolean
  wheelX?: boolean
  viewport: RefObject<HTMLDivElement | null>
  id: string
}
function Track({ horizontal = false, wheelX = false, viewport, id }: TrackProps) {
  const track = useRef<HTMLDivElement>(null)
  const pointer = useRef<{ id: number; grab: number } | undefined>(undefined)
  const [dragging, drag] = useState(false)
  const [state, update] = useState({ range: 0, start: 0, length: 0, position: 0 })
  const dir = horizontal ? 'horizontal' : 'vertical'

  useLayoutEffect(() => {
    const view = viewport.current!,
      rail = track.current!
    const content = view.firstElementChild!
    const sync = () => {
      const available = horizontal ? view.clientWidth : view.clientHeight
      const total = horizontal ? view.scrollWidth : view.scrollHeight
      const extent = horizontal ? rail.clientWidth : rail.clientHeight
      const range = Math.max(0, total - available)
      const length = total ? Math.min(extent, Math.max(28, (extent * available) / total)) : 0
      const start = Math.min(range, Math.max(0, horizontal ? Math.abs(view.scrollLeft) : view.scrollTop))
      const position = range ? (start * (extent - length)) / range : 0
      update((prev) =>
        prev.range === range && prev.start === start && prev.length === length && prev.position === position
          ? prev
          : { range, start, length, position },
      )
    }
    // The sibling rail cannot scroll the viewport natively. On a horizontal-only
    // viewport, also translate a plain mouse wheel while preserving trackpad input.
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || event.defaultPrevented) return
      if (event.currentTarget === view) {
        if (event.deltaX || event.shiftKey || event.altKey || event.metaKey) return
        if (
          event.target instanceof Element &&
          event.target.closest('textarea,select,[contenteditable=true],.yuani-scrollbar-view') !== view
        )
          return
      }
      const rtl = horizontal && getComputedStyle(view).direction === 'rtl'
      const amount = horizontal ? event.deltaX || (rtl ? -event.deltaY : event.deltaY) : event.deltaY
      const scale =
        event.deltaMode === 1
          ? 16
          : event.deltaMode === 2
            ? horizontal
              ? view.clientWidth
              : view.clientHeight
            : 1
      const key = horizontal ? 'scrollLeft' : 'scrollTop'
      const before = view[key]
      view[key] += amount * scale
      if (before !== view[key]) event.preventDefault()
    }
    const observer = new ResizeObserver(sync)
    observer.observe(view)
    observer.observe(content)
    observer.observe(rail)
    view.addEventListener('scroll', sync, { passive: true })
    rail.addEventListener('wheel', wheel, { passive: false })
    if (wheelX) view.addEventListener('wheel', wheel, { passive: false })
    sync()
    return () => {
      observer.disconnect()
      view.removeEventListener('scroll', sync)
      rail.removeEventListener('wheel', wheel)
      if (wheelX) view.removeEventListener('wheel', wheel)
    }
  }, [horizontal, viewport, wheelX])

  function scroll(offset: number) {
    const view = viewport.current!
    const value = Math.max(0, Math.min(state.range, offset))
    if (horizontal) view.scrollLeft = getComputedStyle(view).direction === 'rtl' ? -value : value
    else view.scrollTop = value
  }
  function locate(x: number, y: number) {
    const rail = track.current!
    const bounds = rail.getBoundingClientRect()
    const distance = horizontal
      ? getComputedStyle(rail).direction === 'rtl'
        ? bounds.right - x
        : x - bounds.left
      : y - bounds.top
    const scale = horizontal ? rail.clientWidth / bounds.width : rail.clientHeight / bounds.height
    return distance * scale
  }
  function seek(position: number, grab: number) {
    const rail = track.current!
    const travel = (horizontal ? rail.clientWidth : rail.clientHeight) - state.length
    if (travel > 0) scroll(((position - grab) * state.range) / travel)
  }
  const enabled = state.range > 0 && state.length > 0
  return (
    <div
      ref={track}
      className="yuani-scrollbar-track"
      role="scrollbar"
      tabIndex={enabled ? 0 : -1}
      aria-hidden={!enabled || undefined}
      aria-label={horizontal ? '水平滚动条' : '垂直滚动条'}
      aria-controls={id}
      aria-orientation={dir}
      aria-valuemin={0}
      aria-valuemax={state.range}
      aria-valuenow={Math.round(state.start)}
      aria-valuetext={(enabled ? Math.round((state.start / state.range) * 100) : 0) + '%'}
      data-dragging={dragging || undefined}
      onPointerDown={(e) => {
        if (!enabled || !e.isPrimary || e.button !== 0) return
        const position = locate(e.clientX, e.clientY)
        const onThumb = position >= state.position && position <= state.position + state.length
        const grab = onThumb ? position - state.position : state.length / 2
        pointer.current = { id: e.pointerId, grab }
        e.currentTarget.focus({ preventScroll: true })
        e.currentTarget.setPointerCapture(e.pointerId)
        drag(true)
        if (!onThumb) seek(position, grab)
      }}
      onPointerMove={(e) => {
        const p = pointer.current
        if (!p || e.pointerId !== p.id) return
        seek(locate(e.clientX, e.clientY), p.grab)
      }}
      onLostPointerCapture={(e) => {
        if (e.pointerId !== pointer.current?.id) return
        pointer.current = undefined
        drag(false)
      }}
      onKeyDown={(e) => {
        if (!enabled || e.altKey || e.metaKey || e.ctrlKey) return
        const view = viewport.current!
        const page = horizontal ? view.clientWidth : view.clientHeight
        const rtl = horizontal && getComputedStyle(view).direction === 'rtl'
        const inc = horizontal ? (rtl ? 'ArrowLeft' : 'ArrowRight') : 'ArrowDown'
        const dec = horizontal ? (rtl ? 'ArrowRight' : 'ArrowLeft') : 'ArrowUp'
        let target: number
        switch (e.key) {
          case 'Home':
            target = 0
            break
          case 'End':
            target = state.range
            break
          case 'PageUp':
            target = state.start - page
            break
          case 'PageDown':
            target = state.start + page
            break
          case inc:
            target = state.start + 32
            break
          case dec:
            target = state.start - 32
            break
          default:
            return
        }
        e.preventDefault()
        scroll(target)
      }}
    >
      <span
        className="yuani-scrollbar-thumb"
        aria-hidden
        style={
          horizontal
            ? { insetInlineStart: state.position, width: state.length }
            : { top: state.position, height: state.length }
        }
      />
    </div>
  )
}

export function Scrollbar({
  axis = 'vertical',
  height = 200,
  id,
  ref,
  children,
  dir,
  hidden,
  tabIndex = 0,
  style,
  className,
  'aria-label': label,
  'aria-labelledby': labelledBy,
  ...props
}: ScrollbarProps) {
  const uid = useId()
  const view = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => view.current!, [])
  const viewId = id || uid
  return (
    <div
      className={['yuani-scrollbar', className].filter(Boolean).join(' ')}
      data-axis={axis}
      dir={dir}
      hidden={hidden}
      style={{ height, ...style }}
    >
      <div
        {...props}
        ref={view}
        id={viewId}
        className="yuani-scrollbar-view"
        role="region"
        tabIndex={tabIndex}
        aria-label={label ?? (labelledBy ? undefined : '滚动区域')}
        aria-labelledby={labelledBy}
      >
        <div className="yuani-scrollbar-body">{children}</div>
      </div>
      {axis !== 'horizontal' && <Track viewport={view} id={viewId} />}
      {axis !== 'vertical' && <Track horizontal wheelX={axis === 'horizontal'} viewport={view} id={viewId} />}
    </div>
  )
}
