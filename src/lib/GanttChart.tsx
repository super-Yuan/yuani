import { useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { ArrowLeft, ArrowRight, Minus, Plus } from 'lucide-react'
import { dayMs, iso, latest, parse } from './calendar.tsx'
import { Button } from './Elements.tsx'
import { usePlanDrag, type PlanProps } from './planning.ts'

export type GanttTask = {
  id: string
  title: string
  start: string
  duration: number
  progress?: number
  color?: string
  disabled?: boolean
}
export type GanttChartProps<T extends GanttTask = GanttTask> = PlanProps & {
  tasks: readonly T[]
  onChange: (tasks: T[], changed: T) => void
  startDate: string
  days: number
  dayWidth?: number
  markerDate?: string
  showProgress?: boolean
}
type Period = { start: number; duration: number }
type Handle = 'move' | 'resize'
type Gesture = { id: string; x: number; action: Handle; width: number }
const options = [
  ['move', -1, '提前一天', ArrowLeft],
  ['move', 1, '推迟一天', ArrowRight],
  ['resize', -1, '缩短一天', Minus],
  ['resize', 1, '延长一天', Plus],
] as const
function range({ start, duration }: Period) {
  const monthDay = (day: number) => iso(day).slice(5).replace('-', '/')
  return monthDay(start) + (duration > 1 ? ' – ' + monthDay(start + duration - 1) : '')
}
function period(task: GanttTask): Period | undefined {
  const start = parse(task.start)
  if (
    start === undefined ||
    !Number.isInteger(task.duration) ||
    task.duration < 1 ||
    start + task.duration - 1 > latest
  )
    return
  return { start, duration: task.duration }
}
function clamp(n: number, low: number, high: number) {
  return Math.max(low, Math.min(high, n))
}

export function GanttChart<T extends GanttTask>({
  tasks,
  onChange,
  startDate,
  days,
  dayWidth = 36,
  markerDate,
  showProgress = true,
  animated = true,
  disabled,
  empty = '暂无任务',
  className,
  ...props
}: GanttChartProps<T>) {
  const help = useId()
  const [selected, select] = useState<string>()
  const [draft, preview] = useState<Period & { id: string }>()
  const [inset, setInset] = useState(96)
  const header = useRef<HTMLDivElement>(null)
  const first = parse(startDate) ?? 0
  const count = Math.min(Number.isFinite(days) ? Math.floor(days) : 0, 366, latest - first + 1)
  const end = first + count
  const width = Number.isFinite(dayWidth) ? clamp(dayWidth, 32, 96) : 36
  const marker = parse(markerDate)
  const dates = Array.from({ length: count }, (_, i) => first + i)
  const visible = (item: Period) => item.start >= first && item.start + item.duration <= end
  function editable(item: T) {
    const value = period(item)
    return !disabled && !item.disabled && !!value && visible(value)
  }
  const active = tasks.find((item) => item.id === selected && editable(item)) ?? tasks.find(editable)
  function adjust(task: T, action: Handle, delta: number) {
    const { start, duration } = period(task)!
    return action === 'move'
      ? { start: clamp(start + delta, first, end - duration), duration }
      : { start, duration: clamp(duration + delta, 1, end - start) }
  }
  function change(task: T, value: Period) {
    preview(undefined)
    const start = iso(value.start)
    if (!editable(task) || (task.start === start && task.duration === value.duration)) return
    const changed = { ...task, start, duration: value.duration }
    onChange(
      tasks.map((item) => (item === task ? changed : item)),
      changed,
    )
  }
  const pointer = usePlanDrag<Gesture>(
    ({ id }) => tasks.some((task) => task.id === id && editable(task)),
    ({ id, action, x, width }, point, done) => {
      const task = tasks.find((item) => item.id === id)
      if (!task || !editable(task)) return preview(undefined)
      const delta = Math.round((point.x + pointer.viewport.current!.scrollLeft - x) / width)
      const next = adjust(task, action, delta)
      if (done) change(task, next)
      else
        preview((prev) =>
          prev?.start === next.start && prev.duration === next.duration && prev.id === id
            ? prev
            : { ...next, id },
        )
    },
    () => preview(undefined),
    inset,
  )
  function begin(e: PointerEvent<HTMLButtonElement>, task: T, action: Handle) {
    const width = e.currentTarget.parentElement!.parentElement!.getBoundingClientRect().width / count
    const x = e.clientX + pointer.viewport.current!.scrollLeft
    pointer.start(e, { id: task.id, action, width, x }, e.currentTarget)
  }
  function keydown(e: KeyboardEvent, task: T, action: Handle) {
    if (pointer.drag.current || !['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(e.key)) return
    e.preventDefault()
    e.stopPropagation()
    const delta = e.key === 'Home' ? -count : e.key === 'End' ? count : e.key === 'ArrowLeft' ? -1 : 1
    const mode = e.shiftKey ? 'resize' : action
    const next = adjust(task, mode, delta)
    reveal(next, mode)
    change(task, next)
  }
  useLayoutEffect(() => {
    const el = header.current
    if (!el) return
    function measure() {
      setInset(el!.offsetWidth)
    }
    measure()
    const observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : undefined
    observer?.observe(el)
    return () => observer?.disconnect()
  }, [!!tasks.length, startDate, count])
  function reveal(value: Period, mode: Handle) {
    const host = pointer.viewport.current!
    const track = host.querySelector<HTMLElement>('.yuani-gantt-calendar')!
    const scale = track.offsetWidth / count
    const start = (value.start - first) * scale
    const right = start + value.duration * scale
    const space = host.clientWidth - inset
    if (right - start > space) host.scrollLeft = mode === 'resize' ? right - space : start
    else if (right > host.scrollLeft + space) host.scrollLeft = right - space
    else if (start < host.scrollLeft) host.scrollLeft = start
  }

  const invalid = parse(startDate) === undefined || count < 1
  const current = active && (active.id === draft?.id ? draft : period(active)!)
  return (
    <div
      {...props}
      role="group"
      className={['yuani-gantt', className].filter(Boolean).join(' ')}
      aria-disabled={disabled || undefined}
      data-animated={animated || undefined}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && pointer.drag.current) {
          e.preventDefault()
          e.stopPropagation()
          pointer.cancel()
        }
      }}
    >
      <span id={help} hidden>
        左右键调整日期，按住 Shift 调整工期。拖动时按 Esc 取消。
      </span>
      {invalid || !tasks.length ? (
        <div className="yuani-drag-empty">{invalid ? '日期范围无效' : empty}</div>
      ) : (
        <div className="yuani-gantt-viewport" ref={pointer.viewport} {...pointer.events}>
          <div
            className="yuani-gantt-sheet"
            style={{ minWidth: 'calc(var(--yuani-gantt-label) + ' + count * width + 'px)' }}
          >
            <div className="yuani-gantt-corner" ref={header}>
              <small>{startDate.slice(0, 4)} 年</small>
              <strong>{Number(startDate.slice(5, 7))} 月</strong>
            </div>
            <div className="yuani-gantt-calendar">
              {dates.map((day) => {
                const date = new Date(day * dayMs)
                const week = date.getUTCDay()
                return (
                  <div
                    key={day}
                    data-weekend={week === 6 || week === 0 || undefined}
                    data-marker={marker === day || undefined}
                    title={iso(day)}
                  >
                    <small>
                      {day !== first && date.getUTCDate() === 1
                        ? date.getUTCMonth() + 1 + '月'
                        : '日一二三四五六'[week]}
                    </small>
                    <time dateTime={iso(day)}>{date.getUTCDate()}</time>
                  </div>
                )
              })}
            </div>
            {tasks.map((task, index) => {
              const value = draft?.id === task.id ? draft : period(task)
              const start = value ? Math.max(first, value.start) : first
              const span = value ? Math.min(end, value.start + value.duration) - start : 0
              const progress =
                showProgress && Number.isFinite(task.progress) ? clamp(task.progress!, 0, 100) : undefined
              const locked = !editable(task)
              const caption =
                task.title +
                (value ? '，' + range(value) + '，' + value.duration + ' 天' : '') +
                (progress === undefined ? '' : '，进度 ' + progress + '%')
              const controls = (action: Handle) => ({
                disabled: locked,
                'aria-label': (action === 'move' ? '移动' : '调整工期') + caption,
                'aria-describedby': help,
                onFocus: () => select(task.id),
                onPointerDown: (e: PointerEvent<HTMLButtonElement>) => begin(e, task, action),
                onKeyDown: (e: KeyboardEvent) => keydown(e, task, action),
              })
              return (
                <div key={task.id} className="yuani-gantt-row" data-selected={active === task || undefined}>
                  <button
                    type="button"
                    className="yuani-gantt-name"
                    title={caption}
                    disabled={locked}
                    aria-pressed={active === task}
                    aria-label={'定位' + caption}
                    onClick={() => {
                      select(task.id)
                      if (value) reveal(value, 'move')
                    }}
                  >
                    <strong>{task.title}</strong>
                    <small>{value ? range(value) : '日期无效'}</small>
                  </button>
                  <div className="yuani-gantt-track">
                    {span > 0 && value ? (
                      <div
                        className="yuani-gantt-bar"
                        data-dragging={draft?.id === task.id || undefined}
                        data-locked={locked || undefined}
                        title={caption}
                        style={{
                          left: ((start - first) * 100) / count + '%',
                          width: (span * 100) / count + '%',
                          color: task.color ?? 'var(--yuani-chart-' + ((index % 6) + 1) + ')',
                        }}
                      >
                        <span className="yuani-gantt-fill" style={{ width: (progress ?? 100) + '%' }} />
                        <button type="button" className="yuani-gantt-move" {...controls('move')}>
                          {span * width >= 64 &&
                            (progress === undefined ? value.duration + ' 天' : progress + '%')}
                        </button>
                        <button type="button" className="yuani-gantt-resize" {...controls('resize')} />
                      </div>
                    ) : (
                      <span className="yuani-gantt-out">{value ? '超出显示范围' : '请检查起止日期'}</span>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      )}
      {!invalid && active && current && (
        <div className="yuani-drag-controls">
          <small role="status">
            {active.title} · {range(current)} · {current.duration} 天
          </small>
          <div role="group" aria-label="调整排期">
            {options.map(([action, delta, name, Icon]) => {
              const next = adjust(active, action, delta)
              return (
                <Button
                  key={name}
                  variant="secondary"
                  title={name}
                  aria-label={name}
                  disabled={!!draft || (next.start === current.start && next.duration === current.duration)}
                  onClick={() => {
                    reveal(next, action)
                    change(active, next)
                  }}
                >
                  <Icon size={15} aria-hidden />
                </Button>
              )
            })}
          </div>
        </div>
      )}
    </div>
  )
}
