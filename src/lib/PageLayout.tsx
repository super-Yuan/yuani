import {
  useId,
  useRef,
  useLayoutEffect,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from 'react'
import { PanelLeftClose, PanelLeftOpen, PanelRightClose, PanelRightOpen } from 'lucide-react'

export type LayoutProps = ComponentPropsWithRef<'div'> & {
  style?: CSSProperties & {
    '--yuani-layout-padding'?: string
    '--yuani-layout-rail-padding'?: string
  }
  header?: ReactNode
  footer?: ReactNode
  sidebar?: ReactNode
  secondarySidebar?: ReactNode
  secondaryLabel?: string
  secondaryWidth?: number
  collapseBelow?: number
  storageKey?: string
  sidebarLabel?: string
  sidebarWidth?: number
  side?: 'left' | 'right'
  bordered?: boolean
  collapsible?: boolean
  collapsed?: boolean
  defaultCollapsed?: boolean
  onCollapsedChange?: (collapsed: boolean) => void
}

export function Layout({
  header,
  footer,
  sidebar,
  sidebarLabel = '侧栏',
  secondarySidebar,
  secondaryLabel = '二级侧栏',
  secondaryWidth = 156,
  collapseBelow,
  storageKey,
  sidebarWidth = 120,
  side = 'left',
  bordered = true,
  collapsible = false,
  collapsed,
  defaultCollapsed = false,
  onCollapsedChange,
  children,
  className,
  style,
  ...props
}: LayoutProps) {
  const id = useId()
  const [local, setLocal] = useState(defaultCollapsed)
  const [folded, setFolded] = useState(false)
  const [narrow, setNarrow] = useState(false)
  const [compactOpen, setCompactOpen] = useState(false)
  const viewport = useRef<HTMLDivElement>(null)
  const cache = storageKey && 'yuani:layout:' + storageKey
  useLayoutEffect(() => {
    if (!cache) return
    try {
      const saved = localStorage.getItem(cache)
      setLocal(saved == null ? defaultCollapsed : saved[0] === '1')
      setFolded(saved?.[1] === '1')
    } catch {
      /* Storage may be disabled inside embedded previews. */
    }
  }, [cache])
  useLayoutEffect(() => {
    const el = viewport.current
    if (!el || !collapseBelow || collapseBelow <= 0) {
      setNarrow(false)
      return
    }
    function check(width: number) {
      const small = width < (collapseBelow ?? 0)
      setNarrow(small)
      if (!small) setCompactOpen(false)
    }
    check(el.clientWidth)
    const observer = new ResizeObserver(([entry]) => check(entry.contentRect.width))
    observer.observe(el)
    return () => observer.disconnect()
  }, [collapseBelow])
  function remember(a: boolean, b: boolean) {
    if (!cache || narrow) return
    try {
      localStorage.setItem(cache, Number(a).toString() + Number(b))
    } catch {
      /* session-only */
    }
  }
  const hidden = collapsed ?? (narrow ? !compactOpen : local)
  const dual = secondarySidebar != null && secondarySidebar !== false
  const SecondaryIcon = (side === 'left') !== folded ? PanelLeftClose : PanelRightClose
  const left = side === 'left'
  const width = Number.isFinite(sidebarWidth) && sidebarWidth > 0 ? sidebarWidth : 120
  const hasSidebar = sidebar != null && sidebar !== false
  const hasHeader = header != null && header !== false
  const Icon = left ? (hidden ? PanelLeftOpen : PanelLeftClose) : hidden ? PanelRightOpen : PanelRightClose
  const toggle = hasSidebar && (collapsible || narrow || dual) && (
    <>
      {dual && !hidden && (
        <button
          type="button"
          className="yuani-layout-toggle"
          aria-controls={id + '-second'}
          aria-expanded={!folded}
          aria-label={(folded ? '展开' : '收起') + secondaryLabel}
          onClick={() => {
            setFolded(!folded)
            remember(hidden, !folded)
          }}
        >
          <SecondaryIcon size={16} aria-hidden />
        </button>
      )}
      {(collapsible || narrow) && (
        <button
          className="yuani-layout-toggle"
          type="button"
          aria-controls={id}
          aria-expanded={!hidden}
          aria-label={hidden ? '展开侧栏' : '收起侧栏'}
          onClick={() => {
            if (collapsed === undefined) {
              if (narrow) setCompactOpen(hidden)
              else {
                setLocal(!hidden)
                remember(!hidden, folded)
              }
            }
            onCollapsedChange?.(!hidden)
          }}
        >
          <Icon key={String(hidden)} size={18} aria-hidden />
        </button>
      )}
    </>
  )
  const secondary = dual && hasSidebar && (
    <div
      id={id + '-second'}
      role="complementary"
      aria-label={secondaryLabel}
      aria-hidden={hidden || folded || undefined}
      inert={hidden || folded}
      className="yuani-layout-rail"
      style={
        {
          '--yuani-layout-width':
            (Number.isFinite(secondaryWidth) && secondaryWidth > 0 ? secondaryWidth : 156) + 'px',
        } as CSSProperties
      }
    >
      <div className="yuani-layout-sidebar">{secondarySidebar}</div>
    </div>
  )
  // Keep the panel mounted while it folds so form values and scroll positions survive.
  const rail = hasSidebar && (
    <div
      className="yuani-layout-rail"
      id={id}
      role="complementary"
      aria-label={sidebarLabel}
      inert={hidden}
      aria-hidden={hidden || undefined}
    >
      <div className="yuani-layout-sidebar">{sidebar}</div>
    </div>
  )
  return (
    <div
      {...props}
      className={['yuani-layout', className].filter(Boolean).join(' ')}
      data-side={side}
      data-collapsed={(hasSidebar && hidden) || undefined}
      data-bordered={bordered || undefined}
      style={{ '--yuani-layout-width': width + 'px', ...style } as CSSProperties}
    >
      {(hasHeader || toggle) && (
        <div className="yuani-layout-header">
          {left && toggle}
          {hasHeader && <div className="yuani-layout-heading">{header}</div>}
          {!left && toggle}
        </div>
      )}
      <div ref={viewport} className="yuani-layout-body" data-dual={(dual && !folded) || undefined}>
        {left && rail}
        {left && secondary}
        <div className="yuani-layout-content">{children}</div>
        {!left && secondary}
        {!left && rail}
      </div>
      {footer != null && footer !== false && <div className="yuani-layout-footer">{footer}</div>}
    </div>
  )
}
