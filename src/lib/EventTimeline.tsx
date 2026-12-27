import { reducedMotion } from './motion.ts'
import { useLayoutEffect, useRef, type ComponentPropsWithRef, type Key, type ReactNode } from 'react'

export type TimelineItem = {
  key: Key
  title: ReactNode
  time?: ReactNode
  description?: ReactNode
  icon?: ReactNode
  tone?: 'neutral' | 'primary' | 'success' | 'warning' | 'danger'
  current?: boolean
}
export type EventTimelineProps = Omit<
  ComponentPropsWithRef<'ol'>,
  'children' | 'reversed' | 'ref' | 'role'
> & {
  items: readonly TimelineItem[]
  reverse?: boolean
  timePosition?: 'inline' | 'above'
}
export function EventTimeline({
  items,
  reverse = false,
  timePosition = 'inline',
  className,
  ...props
}: EventTimelineProps) {
  const list = useRef<HTMLOListElement>(null)
  const previous = useRef(new Map<Element, number>())
  // Track keyed list items, so the same row keeps focus while filtering or changing order.
  useLayoutEffect(() => {
    const offsets = new Map<Element, number>()
    const animated = !reducedMotion(list.current)
    for (const node of list.current!.children) {
      const top = (node as HTMLElement).offsetTop
      offsets.set(node, top)
      const from = previous.current.get(node)
      if (animated && from !== undefined && top !== from) {
        node.animate?.([{ translate: '0 ' + (from - top) + 'px' }, { translate: '0 0' }], {
          duration: 340,
          easing: 'cubic-bezier(.2,.8,.2,1)',
        })
      }
    }
    previous.current = offsets
  })
  return (
    <ol
      {...props}
      role="list"
      className={['yuani-events', className].filter(Boolean).join(' ')}
      ref={list}
      data-time={timePosition}
    >
      {(reverse ? [...items].reverse() : items).map((item, index) => (
        <li
          key={item.key}
          data-tone={item.tone ?? (item.current ? 'primary' : 'neutral')}
          aria-current={item.current ? 'step' : undefined}
          style={{ animationDelay: Math.min(index, 5) * 32 + 'ms' }}
        >
          <span aria-hidden className="yuani-event-mark">
            {item.icon ?? <span />}
          </span>
          <div className="yuani-event-body">
            <div className="yuani-event-heading">
              <div className="yuani-event-title">{item.title}</div>
              {item.time != null && <div className="yuani-event-time">{item.time}</div>}
            </div>
            {item.description != null && <div className="yuani-event-description">{item.description}</div>}
          </div>
        </li>
      ))}
    </ol>
  )
}
