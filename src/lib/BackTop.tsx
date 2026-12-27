import { useEffect, useRef, useState, type ComponentPropsWithRef, type RefObject } from 'react'
import { ArrowUp } from 'lucide-react'
import { followScroll, scrollRegion } from './Anchor.tsx'

export type BackTopProps = Omit<ComponentPropsWithRef<'button'>, 'children' | 'type'> & {
  container?: RefObject<HTMLElement | null>
  threshold?: number
  showProgress?: boolean
}

export function BackTop({
  container,
  threshold = 160,
  showProgress = true,
  className,
  'aria-label': label,
  onClick,
  disabled,
  ...props
}: BackTopProps) {
  const [visible, setVisible] = useState(false)
  const ring = useRef<SVGCircleElement>(null)
  const min = Number.isFinite(threshold) ? Math.max(0, threshold) : 160
  useEffect(() => {
    const root = container?.current ?? null
    if (container && !root) return
    return followScroll(
      root,
      (top, range) => {
        const position = Math.min(top, range)
        setVisible(position > 0 && position >= min)
        if (ring.current)
          ring.current.style.strokeDashoffset = String(range ? 100 - (position / range) * 100 : 100)
      },
      root ? Array.from(root.children) : [],
    )
  }, [container, min, showProgress])
  return (
    <button
      {...props}
      type="button"
      className={['yuani-back-top', className].filter(Boolean).join(' ')}
      aria-label={label ?? (props['aria-labelledby'] ? undefined : '回到顶部')}
      aria-hidden={!visible || undefined}
      disabled={disabled || !visible}
      data-local={!!container || undefined}
      onClick={(e) => {
        onClick?.(e)
        if (e.defaultPrevented || (container && !container.current)) return
        const root = container?.current ?? null
        scrollRegion(root, 0, e.detail === 0 ? (root ?? document.body) : undefined, e.currentTarget)
      }}
    >
      {showProgress && (
        <svg viewBox="0 0 44 44" fill="none" className="yuani-back-progress" aria-hidden>
          <circle cx="22" cy="22" r="20" stroke="var(--yuani-border)" strokeWidth="2" />
          <circle
            ref={ring}
            cx="22"
            cy="22"
            r="20"
            stroke="currentColor"
            strokeWidth="2.5"
            pathLength="100"
            strokeLinecap="round"
            strokeDasharray="100"
            strokeDashoffset="100"
          />
        </svg>
      )}
      <ArrowUp size={19} strokeWidth={2.2} aria-hidden />
    </button>
  )
}
