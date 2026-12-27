import { useId, useLayoutEffect, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, Check, GripVertical, X } from 'lucide-react'
import { Button } from './Elements.tsx'
import { useFlow } from './Layout.tsx'
import { usePlanDrag, type PlanProps } from './planning.ts'

export type KanbanColumn = { id: string; title: string; color?: string }
export type KanbanCard = { id: string; title: string; column: string; disabled?: boolean }
export type KanbanProps<T extends KanbanCard = KanbanCard> = PlanProps & {
  columns: readonly KanbanColumn[]
  cards: readonly T[]
  onChange: (cards: T[], moved: T) => void
  renderCard?: (card: T) => ReactNode
  showCount?: boolean
}
type Slot = { column: string; index: number }
type Preview = { id: string; slot?: Slot; pointer: boolean }
const steps = [
  ['ArrowLeft', '移到前一列', ArrowLeft],
  ['ArrowRight', '移到后一列', ArrowRight],
  ['ArrowUp', '上移', ArrowUp],
  ['ArrowDown', '下移', ArrowDown],
] as const

function Lane({ children, animated }: { children: ReactNode; animated: boolean }) {
  const track = useFlow(animated)
  return (
    <div className="yuani-kanban-stack" role="list" ref={track}>
      {children}
    </div>
  )
}

export function Kanban<T extends KanbanCard>({
  columns,
  cards,
  onChange,
  renderCard,
  showCount = true,
  disabled,
  animated = true,
  empty = '暂无卡片',
  className,
  ...props
}: KanbanProps<T>) {
  const help = useId()
  const [draft, preview] = useState<Preview>()
  const [notice, announce] = useState('')
  const ghost = useRef<HTMLDivElement>(null)
  const restore = useRef<string | undefined>(undefined)
  const groups = new Map(columns.map((column) => [column.id, [] as T[]]))
  for (const card of cards) groups.get(card.column)?.push(card)
  const find = (id: string) => cards.find((item) => item.id === id && groups.has(item.column))
  const source = draft && find(draft.id)
  const slot = draft?.slot
  const others = (card: T, column: string) => groups.get(column)!.filter((item) => item !== card)
  function coordinate(card: T) {
    return { column: card.column, index: groups.get(card.column)!.indexOf(card) }
  }
  function describe(card: T, to: Slot) {
    const name = columns.find((item) => item.id === to.column)?.title
    return card.title + '，' + name + '，第 ' + (to.index + 1) + ' 位'
  }
  function cancel() {
    preview(undefined)
    announce('已取消移动')
  }
  function commit(card: T, to?: Slot) {
    if (!to || !groups.has(to.column) || card.disabled || disabled) return cancel()
    restore.current = card.id
    preview(undefined)
    const siblings = others(card, to.column)
    const index = Math.min(to.index, siblings.length)
    announce('已放下' + describe(card, { ...to, index }))
    if (card.column === to.column && coordinate(card).index === index) return
    // Preserve the relative order of all other cards, including filtered columns.
    const next = cards.filter((item) => item !== card)
    const moved = { ...card, column: to.column }
    const at = siblings[index]
      ? next.indexOf(siblings[index])
      : siblings.length
        ? next.indexOf(siblings[siblings.length - 1]) + 1
        : next.length
    next.splice(at, 0, moved)
    onChange(next, moved)
  }
  function step(key: string) {
    if (!source || !slot) return
    const { column, index } = slot
    const offset = key === 'ArrowRight' ? 1 : key === 'ArrowLeft' ? -1 : 0
    if (offset) {
      const id = columns[columns.findIndex((c) => c.id === column) + offset]?.id
      if (id !== undefined) return { column: id, index: Math.min(index, others(source, id).length) }
    } else {
      const end = others(source, column).length
      const n = key === 'Home' ? 0 : key === 'End' ? end : index + (key === 'ArrowUp' ? -1 : 1)
      if (n >= 0 && n <= end && n !== index) return { column, index: n }
    }
  }
  function shift(key: string) {
    const to = step(key)
    if (!source || !to) return
    preview({ id: source.id, slot: to, pointer: false })
    announce(describe(source, to))
  }
  function locate(card: T, x: number, y: number) {
    const root = pointer.viewport.current!
    const box = root.getBoundingClientRect()
    if (x < box.left - 16 || x > box.right + 16 || y < box.top - 16 || y > box.bottom + 16) return
    const lanes = Array.from(root.children) as HTMLElement[]
    const lane = lanes.find((el) => x < el.getBoundingClientRect().right + 5) ?? lanes.at(-1)
    if (!lane) return
    const column = lane.dataset.lane!
    const items = lane.querySelectorAll<HTMLElement>(':scope > .yuani-kanban-stack > [data-card]')
    let index = 0
    for (const el of items) {
      if (el.dataset.card === card.id) continue
      const rect = el.getBoundingClientRect()
      if (y < rect.top + rect.height / 2) break
      index++
    }
    return { column, index }
  }
  function placeGhost(x: number, y: number) {
    const chip = ghost.current
    if (!chip) return
    const box = pointer.viewport.current!.getBoundingClientRect()
    const left = Math.max(0, Math.min(box.width - chip.offsetWidth, x - box.left - chip.offsetWidth / 2))
    const top = Math.max(0, Math.min(box.height - 32, y - box.top - 42))
    chip.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)'
  }
  const pointer = usePlanDrag<string>(
    (id) => !disabled && !!find(id) && !find(id)?.disabled,
    (id, { x, y }, done) => {
      const card = find(id)
      if (!card) return cancel()
      const to = locate(card, x, y)
      if (done) return commit(card, to)
      placeGhost(x, y)
      preview((last) =>
        last?.pointer && last.slot?.column === to?.column && last.slot?.index === to?.index
          ? last
          : { id, slot: to, pointer: true },
      )
    },
    cancel,
  )
  function begin(e: PointerEvent<HTMLDivElement>, card: T) {
    const handle = e.currentTarget.querySelector<HTMLButtonElement>(':scope > .yuani-kanban-grip')!
    if (
      !handle.contains(e.target as Node) &&
      (e.pointerType === 'touch' ||
        (e.target as HTMLElement).closest('button,a,input,select,textarea,[contenteditable]'))
    )
      return
    pointer.start(e, card.id, handle)
  }
  useLayoutEffect(() => {
    if (draft && (!source || source.disabled || disabled || (slot && !groups.has(slot.column)))) cancel()
    const active = pointer.drag.current
    if (active?.moving) placeGhost(active.x, active.y)
    const root = pointer.viewport.current!
    if (restore.current !== undefined) {
      const handle = Array.from(root.querySelectorAll<HTMLButtonElement>('.yuani-kanban-grip')).find(
        (item) => item.parentElement?.dataset.card === restore.current,
      )
      handle?.focus({ preventScroll: true })
      handle?.parentElement?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
      restore.current = undefined
    } else if (slot && !draft?.pointer) {
      root
        .querySelector<HTMLElement>('[data-slot], [data-target] .yuani-kanban-empty')
        ?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
    }
  }, [cards, columns, draft, disabled])
  return (
    <div
      {...props}
      role="group"
      className={['yuani-kanban', className].filter(Boolean).join(' ')}
      aria-disabled={disabled || undefined}
      data-animated={animated || undefined}
      onBlur={(e) => {
        if (
          draft &&
          !pointer.drag.current &&
          !e.currentTarget.contains(e.relatedTarget) &&
          !e.target.matches(':disabled')
        )
          cancel()
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (draft || pointer.drag.current)) {
          e.stopPropagation()
          e.preventDefault()
          restore.current = source?.id
          if (pointer.drag.current) pointer.cancel()
          else cancel()
        } else if (
          source &&
          !pointer.drag.current &&
          ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)
        ) {
          e.preventDefault()
          e.stopPropagation()
          shift(e.key)
        }
      }}
    >
      <span id={help} hidden>
        拖动手柄或按空格拾起。左右键换列，上下键排序，回车确认，Esc 取消。
      </span>
      <div role="status" className="yuani-drag-announcement">
        {notice}
      </div>
      <div className="yuani-kanban-viewport" ref={pointer.viewport} {...pointer.events}>
        {columns.map((column, i) => {
          const items = groups.get(column.id)!
          const target = source && slot?.column === column.id
          const siblings = target ? others(source, column.id) : []
          const before = target && siblings[slot.index]
          const after = target && !before && siblings.at(-1)
          return (
            <div
              key={column.id}
              role="group"
              aria-label={column.title}
              className="yuani-kanban-lane"
              data-lane={column.id}
              data-target={target || undefined}
            >
              <div className="yuani-kanban-heading">
                <i style={{ backgroundColor: column.color ?? 'var(--yuani-chart-' + ((i % 6) + 1) + ')' }} />
                <strong>{column.title}</strong>
                {showCount && <span key={items.length}>{items.length}</span>}
              </div>
              <Lane animated={animated}>
                {items.map((card) => (
                  <div
                    key={card.id}
                    className="yuani-kanban-item"
                    role="listitem"
                    data-card={card.id}
                    data-moving={source === card || undefined}
                    data-slot={before === card ? 'before' : after === card ? 'after' : undefined}
                    onPointerDown={(e) => begin(e, card)}
                  >
                    <div className="yuani-kanban-body">{renderCard ? renderCard(card) : card.title}</div>
                    <button
                      type="button"
                      className="yuani-kanban-grip"
                      aria-label={'移动' + card.title}
                      aria-pressed={source === card}
                      aria-describedby={help}
                      disabled={disabled || card.disabled}
                      onClick={(e) => {
                        if (pointer.ignoreClick.current && e.detail) return
                        if (source === card) return commit(card, slot)
                        const origin = coordinate(card)
                        preview({ id: card.id, slot: origin, pointer: false })
                        announce('已拾起' + describe(card, origin))
                      }}
                    >
                      <GripVertical size={16} aria-hidden />
                    </button>
                  </div>
                ))}
              </Lane>
              {!items.length && <div className="yuani-kanban-empty">{target ? '放在这里' : empty}</div>}
            </div>
          )
        })}
        {!columns.length && <div className="yuani-kanban-empty">{empty}</div>}
      </div>
      {source && draft?.pointer && (
        <div ref={ghost} className="yuani-kanban-ghost" aria-hidden>
          <span>{slot ? source.title : '松开取消'}</span>
        </div>
      )}
      {source && slot && !draft?.pointer && (
        <div className="yuani-drag-controls">
          <small>{describe(source, slot)}</small>
          <div role="group" aria-label="移动卡片" onMouseDown={(e) => e.preventDefault()}>
            {steps.map(([key, name, Icon]) => (
              <Button
                key={key}
                variant="secondary"
                aria-label={name}
                title={name}
                disabled={!step(key)}
                onClick={() => shift(key)}
              >
                <Icon size={15} aria-hidden />
              </Button>
            ))}
            <Button
              variant="secondary"
              aria-label="取消移动"
              onClick={() => {
                restore.current = source.id
                cancel()
              }}
            >
              <X size={15} aria-hidden />
            </Button>
            <Button aria-label="完成移动" onClick={() => commit(source, slot)}>
              <Check size={15} aria-hidden />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
