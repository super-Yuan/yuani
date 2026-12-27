import { useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  Focus,
  GalleryHorizontalEnd,
  Link2,
  Link2Off,
  MessagesSquare,
  PanelsTopLeft,
  RotateCcw,
  Shrink,
  SquarePen,
  PanelLeftClose,
  PanelRightClose,
} from 'lucide-react'

type Region = 'navigation' | 'main' | 'aside'
type Preset = 'workspace' | 'chat' | 'canvas' | 'compare'
type Side = 'navigation' | 'aside'
type Preferences = { navigation: number; aside: number; collapsed: Side[]; region: Region }
export type AiWorkspaceProps = {
  title?: string
  header?: ReactNode
  footer?: ReactNode
  children?: ReactNode
  navigation?: ReactNode
  main?: ReactNode
  aside?: ReactNode
  navigationLabel?: string
  mainLabel?: string
  asideLabel?: string
  bodyHeight?: number
  storageKey?: string
  activeRegion?: Region
  defaultRegion?: Region
  onRegionChange?: (region: Region) => void
  onLayoutChange?: (layout: Preferences) => void
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export type ChatLayoutProps = AiWorkspaceProps & { welcome?: ReactNode; empty?: boolean; follow?: boolean }
export type AiCanvasProps = AiWorkspaceProps & { onSelection?: (selection: string) => void }
export type CompareLayoutProps = AiWorkspaceProps & {
  syncScroll?: boolean
  defaultSyncScroll?: boolean
  onSyncScrollChange?: (sync: boolean) => void
}
type ShellProps = ChatLayoutProps & AiCanvasProps & CompareLayoutProps & { preset: Preset }

const presets = {
  workspace: {
    title: 'AI 工作空间',
    icon: PanelsTopLeft,
    navigation: '导航',
    main: '工作区',
    aside: '检查面板',
    className: 'yuani-ai-workspace',
    split: 32,
  },
  chat: {
    title: '对话工作区',
    icon: MessagesSquare,
    navigation: '会话',
    main: '对话',
    aside: '资料',
    className: 'yuani-chat-layout',
    split: 32,
  },
  canvas: {
    title: '协作画布',
    icon: SquarePen,
    navigation: '目录',
    main: '画布',
    aside: '助手',
    className: 'yuani-ai-canvas',
    split: 38,
  },
  compare: {
    title: '多模型对比',
    icon: GalleryHorizontalEnd,
    navigation: '问题',
    main: '回答 A',
    aside: '回答 B',
    className: 'yuani-compare-layout',
    split: 50,
  },
}
const sequence: Region[] = ['navigation', 'main', 'aside']
function bounded(value: unknown, min: number, max: number, fallback: number) {
  return typeof value === 'number' && Number.isFinite(value)
    ? Math.max(min, Math.min(max, Math.round(value)))
    : fallback
}
function restore(key: string, defaults: Preferences): Preferences {
  if (key)
    try {
      const value = JSON.parse(localStorage.getItem(key) ?? 'null')
      if (value && typeof value === 'object')
        return {
          navigation: bounded(value.navigation, 18, 40, defaults.navigation),
          aside: bounded(value.aside, 24, 65, defaults.aside),
          collapsed: Array.isArray(value.collapsed)
            ? (['navigation', 'aside'] as const).filter((r) => value.collapsed.includes(r))
            : [],
          region: sequence.includes(value.region) ? value.region : defaults.region,
        }
    } catch {
      /* Storage may be disabled in an embedded preview. */
    }
  return defaults
}
function present(node: ReactNode) {
  return node !== null && node !== undefined && typeof node !== 'boolean'
}
function WorkspaceBody({
  preset,
  navigation,
  main,
  children,
  aside,
  header,
  footer,
  title,
  navigationLabel,
  mainLabel,
  asideLabel,
  activeRegion,
  defaultRegion = 'main',
  onRegionChange,
  onLayoutChange,
  storageKey,
  bodyHeight = 600,
  welcome,
  empty,
  follow = true,
  onSelection,
  syncScroll,
  defaultSyncScroll = true,
  onSyncScrollChange,
  className,
  style,
  'aria-label': label,
}: ShellProps) {
  const config = presets[preset]
  const Icon = config.icon
  const labels = {
    navigation: navigationLabel || config.navigation,
    main: mainLabel || config.main,
    aside: asideLabel || config.aside,
  }
  const welcomeVisible = preset === 'chat' && empty && present(welcome)
  const slots = { navigation, main: main ?? children, aside }
  const available = sequence.filter((k) => present(slots[k]) || (k === 'main' && welcomeVisible))
  const primary: Region = available.includes('main') ? 'main' : (available[0] ?? 'main')
  const base: Preferences = {
    region: defaultRegion,
    navigation: preset === 'canvas' ? 38 : 26,
    aside: config.split,
    collapsed: [],
  }
  const key = storageKey ? 'yuani:spaces:' + preset + ':' + storageKey : ''
  const [prefs, setPrefs] = useState<Preferences>(base)
  const [width, setWidth] = useState(0)
  const [solo, setSolo] = useState(false)
  const [synced, setSynced] = useState(defaultSyncScroll)
  const root = useRef<HTMLElement>(null)
  const bodies = useRef<Partial<Record<Region, HTMLDivElement | null>>>({})
  const grip = useRef<{ x: number; initial: number; side: Side; pointer: number } | null>(null)
  const skipScroll = useRef<Partial<Record<Region, number>>>({})
  const progress = useRef<number | undefined>(undefined)
  const lastSelection = useRef('')
  const pinned = useRef(true)
  const isSynced = syncScroll ?? synced
  const compact = width > 0 && width < 680
  const middle = width >= 680 && width < 920
  const requested = activeRegion ?? prefs.region
  const active = available.includes(requested) ? requested : primary
  const single = compact || solo
  const visible = available.filter((r) => {
    if (single) return r === active
    if (r === active || r === primary) return true
    if (prefs.collapsed.includes(r as Side)) return false
    if (middle && available.length === 3) {
      if (active !== primary) return false
      return r === 'aside' || prefs.collapsed.includes('aside')
    }
    return true
  })
  const three = visible.length === 3
  const limit = (side: Side) =>
    side === 'navigation' ? [three ? 20 : 25, three ? 30 : 40] : three ? [25, 42] : [27, 65]
  const size = (side: Side): number => {
    const [min, max] = limit(side)
    if (three && preset === 'compare' && side === 'aside' && prefs.aside === config.split)
      return (100 - sizeNav) / 2
    return bounded(prefs[side], min, max, base[side])
  }
  const sizeNav = bounded(prefs.navigation, limit('navigation')[0], limit('navigation')[1], base.navigation)
  const tracks = visible
    .map((r) => (single || r === primary ? 'minmax(0,1fr)' : size(r as Side) + '%'))
    .join(' ')
  useLayoutEffect(() => {
    setPrefs(restore(key, base))
    setSolo(false)
  }, [key, preset])
  useLayoutEffect(() => {
    const node = root.current
    if (!node) return
    const measure = () => setWidth(node.clientWidth)
    measure()
    if (typeof ResizeObserver === 'undefined') {
      window.addEventListener('resize', measure)
      return () => window.removeEventListener('resize', measure)
    }
    // A panel switch can change shell height immediately. Only consume inline
    // size changes, outside the observer delivery cycle.
    let pending = 0
    let lastWidth = node.clientWidth
    const observer = new ResizeObserver(() => {
      if (node.clientWidth === lastWidth) return
      lastWidth = node.clientWidth
      cancelAnimationFrame(pending)
      pending = requestAnimationFrame(measure)
    })
    observer.observe(node)
    return () => {
      observer.disconnect()
      cancelAnimationFrame(pending)
    }
  }, [])
  // Preserve an upward reading position while new chat messages arrive.
  useLayoutEffect(() => {
    if (preset !== 'chat' || !follow || !pinned.current) return
    const node = bodies.current.main
    if (node && !node.closest('[hidden]')) node.scrollTop = node.scrollHeight
  }, [main, children, follow, preset, welcomeVisible, active, width])
  function commit(next: Preferences, save = true) {
    setPrefs(next)
    if (!save) return
    if (key)
      try {
        localStorage.setItem(key, JSON.stringify(next))
      } catch {
        /* Session-only fallback. */
      }
    onLayoutChange?.(next)
  }
  function choose(region: Region) {
    commit({ ...prefs, region, collapsed: prefs.collapsed.filter((k) => k !== region) })
    onRegionChange?.(region)
  }
  function collapse(side: Side) {
    const region = active === side ? primary : active
    commit({ ...prefs, region, collapsed: [...prefs.collapsed.filter((k) => k !== side), side] })
    if (active === side) onRegionChange?.(primary)
  }
  function adjust(side: Side, value: number, save = true) {
    const [min, max] = limit(side)
    commit({ ...prefs, [side]: bounded(value, min, max, base[side]) }, save)
  }
  function align(region: Region, ratio: number) {
    const target = bodies.current[region]
    if (!target?.clientHeight) return
    target.scrollTop = ratio * (target.scrollHeight - target.clientHeight)
    skipScroll.current[region] = target.scrollTop
  }
  function scroll(source: Region) {
    const node = bodies.current[source]
    if (!node) return
    const top = node.scrollTop
    const travel = node.scrollHeight - node.clientHeight
    if (preset === 'chat' && source === 'main') pinned.current = travel - top <= 32
    if (preset !== 'compare' || source === 'navigation' || !isSynced || travel <= 0) return
    const previous = skipScroll.current[source]
    delete skipScroll.current[source]
    if (previous != null && Math.abs(top - previous) < 1) return
    progress.current = Math.min(1, Math.max(0, top / travel))
    align(source === 'main' ? 'aside' : 'main', progress.current)
  }
  const canCompare = preset === 'compare' && available.includes('main') && available.includes('aside')
  useLayoutEffect(() => {
    progress.current = undefined
    skipScroll.current = {}
    if (canCompare && isSynced) scroll(active === 'aside' ? 'aside' : 'main')
  }, [canCompare, isSynced, key])
  // A single-column layout hides the other scroll container. Apply the last
  // reading position after it becomes measurable again, including on rotation.
  useLayoutEffect(() => {
    if (canCompare && isSynced && progress.current != null) {
      align('main', progress.current)
      align('aside', progress.current)
    }
  }, [active, tracks, width, bodyHeight, canCompare, isSynced])
  function readSelection() {
    if (preset !== 'canvas' || !onSelection) return
    const node = bodies.current.main
    const focus = document.activeElement
    let text = ''
    if (
      (focus instanceof HTMLTextAreaElement ||
        (focus instanceof HTMLInputElement && focus.type === 'text')) &&
      node?.contains(focus)
    ) {
      text = focus.value.slice(focus.selectionStart ?? 0, focus.selectionEnd ?? 0).trim()
    } else {
      const selection = window.getSelection()
      if (
        selection &&
        !selection.isCollapsed &&
        node?.contains(selection.anchorNode) &&
        node.contains(selection.focusNode)
      )
        text = selection.toString().trim()
    }
    if (window.matchMedia?.('(any-pointer: coarse)').matches) {
      if (lastSelection.current === text) return
      lastSelection.current = text
    }
    if (text) onSelection(text)
  }
  // Mobile selection handles may update the range without a mouseup or keyup.
  useLayoutEffect(() => {
    if (preset !== 'canvas' || !onSelection || !window.matchMedia?.('(any-pointer: coarse)').matches) return
    document.addEventListener('selectionchange', readSelection)
    return () => document.removeEventListener('selectionchange', readSelection)
  }, [preset, onSelection])
  function divider(side: Side) {
    const [min, max] = limit(side)
    const direction = side === 'navigation' ? 1 : -1
    const ratio = size(side)
    return (
      <div
        role="separator"
        aria-label={'调整' + labels[side] + '宽度'}
        aria-orientation="vertical"
        tabIndex={0}
        aria-valuenow={ratio}
        aria-valuemin={min}
        aria-valuemax={max}
        aria-valuetext={ratio + '%'}
        className="ysp-grip"
        data-side={side}
        title="拖动或用方向键调整宽度，双击还原"
        onKeyDown={(e) => {
          const delta = e.shiftKey ? 5 : 1
          const value =
            e.key === 'ArrowLeft'
              ? ratio - direction * delta
              : e.key === 'ArrowRight'
                ? ratio + direction * delta
                : e.key === 'Home'
                  ? min
                  : e.key === 'End'
                    ? max
                    : e.key === 'Enter'
                      ? base[side]
                      : undefined
          if (value != null) {
            e.preventDefault()
            adjust(side, value)
          }
        }}
        onDoubleClick={() => adjust(side, base[side])}
        onPointerDown={(e) => {
          if (!e.isPrimary || e.button !== 0) return
          e.currentTarget.setPointerCapture(e.pointerId)
          grip.current = { x: e.clientX, initial: ratio, side, pointer: e.pointerId }
        }}
        onPointerMove={(e) => {
          const start = grip.current
          if (!start || start.pointer !== e.pointerId || start.side !== side || !width) return
          adjust(side, start.initial + (direction * (e.clientX - start.x) * 100) / width, false)
        }}
        onPointerUp={(e) => {
          const start = grip.current
          if (!start || start.pointer !== e.pointerId || start.side !== side) return
          grip.current = null
          adjust(side, start.initial + (direction * (e.clientX - start.x) * 100) / Math.max(1, width))
        }}
        onLostPointerCapture={() => {
          if (grip.current?.side === side) {
            adjust(side, grip.current.initial, false)
            grip.current = null
          }
        }}
      />
    )
  }
  return (
    <section
      ref={root}
      className={['ysp-shell', config.className, className].filter(Boolean).join(' ')}
      aria-label={label || title || config.title}
      data-preset={preset}
      data-compact={compact ? 'true' : 'false'}
      data-single={single ? 'true' : 'false'}
      style={style}
    >
      <div className="ysp-bar">
        <div className="ysp-identity">
          <span aria-hidden>
            <Icon size={17} />
          </span>
          <strong>{title ?? config.title}</strong>
        </div>
        <div className="ysp-tools">
          {canCompare && (
            <button
              type="button"
              className="ysp-tool"
              aria-label="同步滚动"
              aria-pressed={isSynced}
              title="同步滚动"
              onClick={() => {
                setSynced(!isSynced)
                onSyncScrollChange?.(!isSynced)
              }}
            >
              {isSynced ? <Link2 size={16} /> : <Link2Off size={16} />}
              <span>同步滚动</span>
            </button>
          )}
          {available.length > 1 && !compact && (
            <button
              type="button"
              className="ysp-tool"
              aria-pressed={solo}
              aria-label={solo ? '退出专注' : '专注当前区域'}
              title={solo ? '退出专注' : '专注当前区域'}
              onClick={() => setSolo(!solo)}
            >
              {solo ? <Shrink size={16} /> : <Focus size={16} />}
            </button>
          )}
          {available.length > 1 && (
            <button
              type="button"
              className="ysp-tool"
              aria-label="重置布局"
              title="重置布局"
              onClick={() => {
                setSolo(false)
                commit(base)
                onRegionChange?.(available.includes(base.region) ? base.region : primary)
              }}
            >
              <RotateCcw size={15} />
            </button>
          )}
        </div>
        {available.length > 1 && (
          <div role="group" aria-label="工作区域" className="ysp-switch">
            {available.map((r, i) => (
              <button
                type="button"
                key={r}
                aria-pressed={active === r}
                title={labels[r]}
                onKeyDown={(e) => {
                  const index =
                    e.key === 'ArrowRight'
                      ? (i + 1) % available.length
                      : e.key === 'ArrowLeft'
                        ? (i + available.length - 1) % available.length
                        : e.key === 'End'
                          ? available.length - 1
                          : e.key === 'Home'
                            ? 0
                            : -1
                  if (index < 0) return
                  e.preventDefault()
                  choose(available[index])
                  const target = e.currentTarget.parentElement?.children.item(index)
                  if (target instanceof HTMLElement) target.focus()
                }}
                onClick={() => choose(r)}
              >
                <span>{labels[r]}</span>
              </button>
            ))}
          </div>
        )}
      </div>
      {present(header) && <div className="ysp-header">{header}</div>}
      {!!available.length && (
        <div className="ysp-grid" style={{ gridTemplateColumns: tracks }}>
          {available.map((r) => {
            const side = r !== 'main' && r !== primary ? r : undefined
            return (
              <div
                key={r}
                hidden={!visible.includes(r)}
                data-region={r}
                data-active={active === r ? 'true' : 'false'}
                className="ysp-region"
              >
                {!single && visible.length > 1 && (
                  <div className="ysp-band">
                    <span>{labels[r]}</span>
                    {side && (
                      <button
                        type="button"
                        title={'收起' + labels[r]}
                        aria-label={'收起' + labels[r]}
                        className="ysp-tool"
                        onClick={() => collapse(side)}
                      >
                        {side === 'navigation' ? (
                          <PanelLeftClose size={15} />
                        ) : (
                          <PanelRightClose size={15} />
                        )}
                      </button>
                    )}
                  </div>
                )}
                {/* Keep the scroll body (including controlled fields) when the band and
                    separator disappear together at a breakpoint. */}
                <div
                  key="region-body"
                  className="ysp-scroll"
                  role="region"
                  aria-label={labels[r]}
                  tabIndex={0}
                  ref={(node) => {
                    bodies.current[r] = node
                  }}
                  style={{ maxHeight: bounded(bodyHeight, 120, 4000, 600) }}
                  onScroll={() => scroll(r)}
                  onMouseUp={r === 'main' ? readSelection : undefined}
                  onKeyUp={
                    r === 'main'
                      ? (e) => {
                          if (e.shiftKey) readSelection()
                        }
                      : undefined
                  }
                >
                  {r === 'main' && welcomeVisible && <div className="ysp-welcome">{welcome}</div>}
                  <div
                    key="workspace-content"
                    hidden={!!(r === 'main' && welcomeVisible)}
                    className="ysp-slot"
                  >
                    {slots[r]}
                  </div>
                </div>
                {side && visible.length > 1 && divider(side)}
              </div>
            )
          })}
        </div>
      )}
      {present(footer) && <div className="ysp-footer">{footer}</div>}
    </section>
  )
}
export function AiWorkspace(props: AiWorkspaceProps) {
  return <WorkspaceBody {...props} preset="workspace" />
}
export function ChatLayout(props: ChatLayoutProps) {
  return <WorkspaceBody {...props} preset="chat" />
}
export function AiCanvas(props: AiCanvasProps) {
  return <WorkspaceBody {...props} preset="canvas" />
}
export function CompareLayout(props: CompareLayoutProps) {
  return <WorkspaceBody {...props} preset="compare" />
}
