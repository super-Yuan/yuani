import { useId, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import {
  ArrowUpRight,
  ChevronDown,
  ChevronUp,
  Clock3,
  Command,
  FileSearch,
  GripVertical,
  Layers,
  Minus,
  PanelRightOpen,
  Sparkles,
  X,
} from 'lucide-react'
import { reducedMotion } from './motion.ts'

type SurfaceProps = {
  main?: ReactNode
  aside?: ReactNode
  footer?: ReactNode
  title?: string
  context?: string
  open?: boolean
  defaultOpen?: boolean
  onOpenChange?: (open: boolean) => void
  disabled?: boolean
  style?: CSSProperties
  className?: string
  'aria-label'?: string
}
export type CopilotMode = 'push' | 'overlay' | 'floating' | 'embedded'
export type AiDockEdge = 'left' | 'right' | 'top' | 'bottom'
export type CopilotProps = SurfaceProps & {
  mode?: CopilotMode
  defaultMode?: CopilotMode
  onModeChange?: (mode: CopilotMode) => void
}
export type AiDockProps = SurfaceProps & {
  edge?: AiDockEdge
  defaultEdge?: AiDockEdge
  onEdgeChange?: (edge: AiDockEdge) => void
}
export type AiInspectorField = { label: string; value: string }
export type AiInspectorProps = SurfaceProps & {
  recordId?: string
  fields?: readonly AiInspectorField[]
}
export type AiWelcomeItem = {
  id: string
  title: string
  description?: string
  disabled?: boolean
  kind?: 'task' | 'recent'
}
export type AiWelcomeProps = SurfaceProps & {
  description?: string
  items?: readonly AiWelcomeItem[]
  selectedId?: string
  defaultSelectedId?: string
  onSelect?: (id: string) => void
}

const modes: readonly [CopilotMode, string][] = [
  ['push', '推挤'],
  ['overlay', '覆盖'],
  ['floating', '浮动'],
  ['embedded', '内嵌'],
]
const edgeNames = { left: '左侧', right: '右侧', top: '上方', bottom: '下方' }
const edges: readonly AiDockEdge[] = ['left', 'top', 'right', 'bottom']
const edgeKeys: Record<string, AiDockEdge> = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'top',
  ArrowDown: 'bottom',
}
function closestEdge(x: number, y: number, box: DOMRect) {
  const distances = [x - box.left, y - box.top, box.right - x, box.bottom - y]
  return edges[distances.indexOf(Math.min(...distances))]
}

// A long table can put both drop targets outside a phone's viewport. Use
// the visible portion for both the hit test and the docking preview.
function dockArea(root: HTMLElement) {
  const bounds = root.getBoundingClientRect()
  const top = Math.max(0, bounds.top)
  const bottom = Math.min(root.ownerDocument.documentElement.clientHeight, bounds.bottom)
  return {
    box: new DOMRect(bounds.left, top, bounds.width, bottom - top),
    offset: top - bounds.top,
  }
}

function useSurfaceOpen({ open, defaultOpen = true, onOpenChange, disabled }: SurfaceProps) {
  const [state, set] = useState(defaultOpen)
  const shown = open ?? state
  const id = useId()
  const opener = useRef<HTMLButtonElement>(null)
  const closer = useRef<HTMLButtonElement>(null)
  const restoreFocus = useRef<boolean | null>(null)
  function toggle(next: boolean) {
    if (disabled || next === shown) return
    restoreFocus.current = next
    if (open === undefined) set(next)
    onOpenChange?.(next)
  }
  useLayoutEffect(() => {
    if (restoreFocus.current === shown) {
      const target = shown ? closer.current : opener.current
      target?.focus({ preventScroll: true })
      target?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      restoreFocus.current = null
    }
  }, [shown])
  return { shown, id, opener, closer, toggle }
}

function RecordSummary({ fields, recordId, disabled }: AiInspectorProps) {
  const [expanded, set] = useState(false)
  const id = useId()
  if (!fields?.length && !recordId) return null
  return (
    <div className="yasf-summary">
      {recordId && (
        <div className="yasf-record">
          <Layers size={15} aria-hidden />
          {recordId}
        </div>
      )}
      {!!fields?.length && (
        <dl id={id}>
          {(expanded ? fields : fields.slice(0, 4)).map(({ label, value }, i) => (
            <div key={i}>
              <dt>{label}</dt>
              <dd>{value || '—'}</dd>
            </div>
          ))}
        </dl>
      )}
      {fields && fields.length > 4 && (
        <button
          type="button"
          className="yasf-action"
          aria-expanded={expanded}
          aria-controls={id}
          disabled={disabled}
          onClick={() => set(!expanded)}
        >
          {expanded ? '收起字段' : '展开其余 ' + (fields.length - 4) + ' 个字段'}
          {expanded ? <ChevronUp size={16} aria-hidden /> : <ChevronDown size={16} aria-hidden />}
        </button>
      )}
    </div>
  )
}

type FrameProps = CopilotProps & AiDockProps & AiInspectorProps & { kind: 'pilot' | 'dock' | 'inspect' }
function SurfaceFrame(props: FrameProps) {
  const {
    kind,
    mode,
    defaultMode = 'push',
    onModeChange,
    edge,
    defaultEdge = 'right',
    onEdgeChange,
    title,
    context,
    main,
    aside,
    footer,
    fields,
    recordId,
    style,
    className,
    disabled,
  } = props
  const { shown, id, opener, closer, toggle } = useSurfaceOpen(props)
  const [localMode, choose] = useState(defaultMode)
  const [localEdge, place] = useState(defaultEdge)
  const [preview, point] = useState<{ edge: AiDockEdge; offset: number; height: number }>()
  const [switcher, showSwitcher] = useState(false)
  const root = useRef<HTMLDivElement>(null)
  const rail = useRef<HTMLDivElement>(null)
  const content = useRef<HTMLDivElement>(null)
  const modeButton = useRef<HTMLButtonElement>(null)
  const last = useRef<DOMRect | null>(null)
  const travel = useRef<Animation | null>(null)
  const held = useRef<{
    id: number
    startX: number
    startY: number
    box: DOMRect
    offset: number
    dragging: boolean
  } | null>(null)
  const suppress = useRef(false)
  const dock = kind === 'dock'
  const pilot = kind === 'pilot'
  const side = dock ? (edge ?? localEdge) : 'right'
  const layout = pilot ? (mode ?? localMode) : 'push'
  const name = title || (pilot ? 'AI 助手' : dock ? 'AI 停靠栏' : 'AI 检查器')
  const movable = dock && !disabled && (edge === undefined || !!onEdgeChange)
  const canSwitch = pilot && (mode === undefined || !!onModeChange)
  const label = props['aria-label'] || name
  const animateKey = side + '-' + layout + '-' + shown

  useLayoutEffect(() => {
    if (kind === 'inspect' && content.current) content.current.scrollTop = 0
  }, [kind, recordId])

  // The card occupies the new grid track immediately. Only its visual offset
  // travels; long forms and scroll positions stay attached to the same node.
  useLayoutEffect(() => {
    const el = rail.current
    const box = last.current
    last.current = null
    travel.current?.cancel()
    travel.current = null
    if (!el || !box || !root.current) return
    // Reordering stacked regions can move the handle an entire table away.
    // Keep it reachable even when the user has opted out of motion.
    const tall = el.offsetHeight > el.ownerDocument.documentElement.clientHeight
    const anchor = tall ? el.querySelector('.yasf-head') : el
    anchor?.scrollIntoView({ behavior: 'instant', block: tall ? 'start' : 'nearest', inline: 'nearest' })
    if (reducedMotion(el)) return
    const target = el.getBoundingClientRect()
    const frame = root.current.getBoundingClientRect()
    const dx = Math.max(
      frame.left - target.left,
      Math.min(frame.right - target.right, box.left - target.left),
    )
    const dy = Math.max(-96, Math.min(96, box.top - target.top))
    if (Math.abs(dx) + Math.abs(dy) > 2)
      travel.current = el.animate?.(
        [
          { transform: 'translate(' + dx + 'px,' + dy + 'px)', opacity: 0.8 },
          { transform: 'none', opacity: 1 },
        ],
        { duration: 320, easing: 'cubic-bezier(.2,.78,.22,1)' },
      )
  }, [animateKey])
  function remember() {
    last.current = rail.current?.getBoundingClientRect() ?? null
  }
  function setEdge(next: AiDockEdge) {
    if (!movable || next === side) return
    remember()
    if (edge === undefined) place(next)
    onEdgeChange?.(next)
  }
  function cancelDrag() {
    held.current = null
    point(undefined)
  }
  const grip = movable && (
    <button
      type="button"
      className="yasf-icon yasf-grip"
      title="拖动停靠，或按方向键选择边缘"
      aria-label={'移动停靠栏，当前在' + edgeNames[side]}
      aria-describedby={id + '-help'}
      onPointerDown={(e) => {
        if (e.button !== 0 || !e.isPrimary || !root.current) return
        suppress.current = false
        held.current = {
          id: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          ...dockArea(root.current),
          dragging: false,
        }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const start = held.current
        if (!start || e.pointerId !== start.id) return
        if (!start.dragging && Math.hypot(e.clientX - start.startX, e.clientY - start.startY) < 5) return
        start.dragging = true
        const next = closestEdge(e.clientX, e.clientY, start.box)
        if (next !== preview?.edge) point({ edge: next, offset: start.offset, height: start.box.height })
      }}
      onPointerUp={(e) => {
        const start = held.current
        if (!start || start.id !== e.pointerId) return
        suppress.current = start.dragging
        if (start.dragging) setEdge(closestEdge(e.clientX, e.clientY, start.box))
        cancelDrag()
      }}
      onPointerCancel={cancelDrag}
      onLostPointerCapture={cancelDrag}
      onKeyDown={(e) => {
        const next = edgeKeys[e.key]
        if (next) {
          e.preventDefault()
          setEdge(next)
        }
      }}
      onClick={(e) => {
        if (!suppress.current || !e.detail) setEdge(edges[(edges.indexOf(side) + 1) % edges.length])
        suppress.current = false
      }}
    >
      <GripVertical size={17} aria-hidden />
    </button>
  )
  const glyph = pilot ? (
    <Sparkles size={17} aria-hidden />
  ) : dock ? (
    <Command size={16} aria-hidden />
  ) : (
    <FileSearch size={17} aria-hidden />
  )
  return (
    <div
      ref={root}
      className={['yasf', className].filter(Boolean).join(' ')}
      data-kind={kind}
      data-mode={layout}
      data-edge={side}
      data-shown={shown ? 'yes' : 'no'}
      data-standalone={main == null ? 'yes' : undefined}
      style={style}
      onKeyDown={(e) => {
        if (e.key !== 'Escape' || e.defaultPrevented || disabled) return
        if (held.current) {
          suppress.current = true
          cancelDrag()
        } else if (shown && rail.current?.contains(e.target as Node)) {
          if (switcher && canSwitch) {
            showSwitcher(false)
            modeButton.current?.focus({ preventScroll: true })
          } else toggle(false)
        } else return
        e.preventDefault()
        e.stopPropagation()
      }}
    >
      {movable && (
        <span id={id + '-help'} className="yasf-sr">
          拖动到任一边缘，按方向键定位，或点击切换位置。
        </span>
      )}
      <div className="yasf-body">
        {main != null && <div className="yasf-main">{main}</div>}
        <div ref={rail} className="yasf-rail">
          <div className="yasf-launch" hidden={shown}>
            {!shown && grip}
            <button
              type="button"
              className="yasf-action"
              ref={opener}
              aria-label={'展开' + label}
              aria-expanded={false}
              aria-controls={id}
              onClick={() => toggle(true)}
              disabled={disabled}
            >
              {glyph}
              <span>{name}</span>
              <PanelRightOpen size={16} aria-hidden />
            </button>
          </div>
          <section id={id} className="yasf-panel" aria-label={label} hidden={!shown}>
            <div className="yasf-head">
              {shown && grip}
              <span className="yasf-mark">{glyph}</span>
              <div className="yasf-label">
                <strong>{name}</strong>
                {context && (
                  <span className="yasf-context" key={context} aria-live="polite">
                    {context}
                  </span>
                )}
              </div>
              {canSwitch && (
                <button
                  ref={modeButton}
                  type="button"
                  disabled={disabled}
                  title="切换布局"
                  className="yasf-icon"
                  aria-label="切换布局"
                  aria-controls={id + '-modes'}
                  aria-expanded={switcher}
                  onClick={() => showSwitcher(!switcher)}
                >
                  <Layers size={17} aria-hidden />
                </button>
              )}
              <button
                type="button"
                ref={closer}
                disabled={disabled}
                className="yasf-icon"
                aria-expanded={true}
                aria-controls={id}
                aria-label={'收起' + label}
                onClick={() => toggle(false)}
              >
                {dock ? <Minus size={18} aria-hidden /> : <X size={17} aria-hidden />}
              </button>
            </div>
            {canSwitch && (
              <div
                className="yasf-modes"
                role="group"
                aria-label="助手布局"
                id={id + '-modes'}
                hidden={!switcher}
              >
                {modes.map(([value, text]) => (
                  <button
                    key={value}
                    type="button"
                    className="yasf-action"
                    disabled={disabled}
                    aria-pressed={layout === value}
                    onClick={() => {
                      if (layout === value) return
                      remember()
                      if (mode === undefined) choose(value)
                      onModeChange?.(value)
                    }}
                  >
                    {text}
                  </button>
                ))}
              </div>
            )}
            <div className="yasf-content" ref={content}>
              {kind === 'inspect' && (
                <RecordSummary key={recordId} recordId={recordId} fields={fields} disabled={disabled} />
              )}
              {aside}
            </div>
            {footer != null && <div className="yasf-footer">{footer}</div>}
          </section>
        </div>
        {preview && (
          <div className="yasf-drop" style={{ top: preview.offset, height: preview.height }} aria-hidden>
            <div className="yasf-guide" data-destination={preview.edge}>
              <span>{'停靠到' + edgeNames[preview.edge]}</span>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export function Copilot(props: CopilotProps) {
  return <SurfaceFrame {...props} kind="pilot" />
}
export function AiDock(props: AiDockProps) {
  return <SurfaceFrame {...props} kind="dock" />
}
export function AiInspector(props: AiInspectorProps) {
  return <SurfaceFrame {...props} kind="inspect" />
}

export function AiWelcome(props: AiWelcomeProps) {
  const {
    title = '今天想先完成什么？',
    context,
    items = [],
    description,
    selectedId,
    defaultSelectedId = '',
    onSelect,
    main,
    aside,
    footer,
    style,
    className,
    disabled,
  } = props
  const { shown, id, opener, closer, toggle } = useSurfaceOpen(props)
  const [current, set] = useState(defaultSelectedId)
  const active = selectedId ?? current
  const selected = items.find((item) => item.id === active)
  const canEnter = main != null
  return (
    <div className={['yasf', 'yasf-welcome', className].filter(Boolean).join(' ')} style={style}>
      <div className="yasf-recall" hidden={shown}>
        <button
          type="button"
          ref={opener}
          className="yasf-action"
          aria-expanded={false}
          aria-controls={id}
          onClick={() => toggle(true)}
          disabled={disabled}
        >
          <Sparkles size={16} aria-hidden />
          返回任务入口
        </button>
        <span>{selected?.title ?? context ?? title}</span>
      </div>
      <section className="yasf-intro" id={id} aria-label={props['aria-label'] || title} hidden={!shown}>
        <div className="yasf-hero">
          <span className="yasf-orbit">
            <Sparkles size={23} aria-hidden />
          </span>
          <div className="yasf-label">
            {context && <span className="yasf-context">{context}</span>}
            <strong>{title}</strong>
            {description && <span>{description}</span>}
          </div>
        </div>
        {!!items.length && (
          <div className="yasf-tasks">
            {items.map((item) => (
              <button
                key={item.id}
                ref={item === selected && !item.disabled ? closer : undefined}
                type="button"
                className="yasf-task"
                disabled={disabled || item.disabled}
                aria-pressed={item.id === active}
                onClick={() => {
                  if (selectedId === undefined) set(item.id)
                  onSelect?.(item.id)
                  if (canEnter) toggle(false)
                }}
              >
                {item.kind === 'recent' ? <Clock3 size={17} aria-hidden /> : <Layers size={17} aria-hidden />}
                <span className="yasf-label">
                  <strong>{item.title}</strong>
                  {item.description && <span>{item.description}</span>}
                </span>
                <ArrowUpRight size={16} aria-hidden />
              </button>
            ))}
          </div>
        )}
        {canEnter && (
          <button
            className="yasf-action"
            type="button"
            disabled={disabled}
            ref={selected && !selected.disabled ? undefined : closer}
            aria-expanded={true}
            aria-controls={id}
            onClick={() => toggle(false)}
          >
            进入工作区
            <ArrowUpRight size={16} aria-hidden />
          </button>
        )}
      </section>
      {canEnter && (
        <div className="yasf-work" hidden={shown}>
          {main}
        </div>
      )}
      {aside != null && <div className="yasf-side">{aside}</div>}
      {footer != null && <div className="yasf-footer">{footer}</div>}
    </div>
  )
}
