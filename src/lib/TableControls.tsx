import { useRef, useState } from 'react'
import { useYuaniLocale } from './localeContext.ts'
import { PlainButton as Button } from './Elements.tsx'
import { Filter, GripVertical, Columns3, PanelLeft, PanelRight } from 'lucide-react'
import { Popover } from './PopoverCard.tsx'
import type { useTableLayout } from './TableLayout.ts'
import { widthRange } from './TableModel.ts'

export function ColumnSettings({
  columns,
  hidden,
  onChange,
  onPin,
}: {
  columns: readonly { key: string; title: unknown; fixed?: 'left' | 'right' }[]
  hidden: readonly string[]
  onChange: (keys: string[]) => void
  onPin?: (key: string, side: 'left' | 'right') => void
}) {
  const { t } = useYuaniLocale()
  const [open, toggle] = useState(false)
  return (
    <Popover
      title={t('显示列')}
      width={onPin ? 290 : 218}
      open={open}
      onOpenChange={toggle}
      content={() => (
        <span className="yta-filter-panel">
          <span className="yta-options">
            {columns.map((col) => {
              const label = typeof col.title === 'string' ? col.title : col.key
              return <span className="yta-column-option" key={col.key}>
              <label>
                <input
                  className="yuani-checkbox"
                  type="checkbox"
                  checked={!hidden.includes(col.key)}
                  disabled={!hidden.includes(col.key) && columns.length - hidden.length <= 1}
                  onChange={(e) =>
                    onChange(
                      e.currentTarget.checked
                        ? hidden.filter((key) => key !== col.key)
                        : [...hidden, col.key],
                    )
                  }
                />
                {label}
              </label>
              {onPin && (['left', 'right'] as const).map(side => {
                const name = t(side === 'left' ? '固定{label}到左侧' : '固定{label}到右侧', { label })
                return <button key={side} type="button" className="yta-icon yta-pin"
                  aria-label={name} title={name} aria-pressed={col.fixed === side}
                  onClick={() => onPin(col.key, side)}>
                  {side === 'left' ? <PanelLeft size={16} aria-hidden /> : <PanelRight size={16} aria-hidden />}
                </button>
              })}
              </span>
            })}
          </span>
          <span className="yta-filter-tools">
            <button className="yta-link" type="button" onClick={() => onChange([])}>
              {t('全部显示')}
            </button>
            <button
              className="yuani-button yuani-button--primary"
              type="button"
              onClick={() => toggle(false)}
            >
              {t('完成')}
            </button>
          </span>
        </span>
      )}
    >
      <Button style={{ padding: '6px 9px', minHeight: 34, fontSize: 13 }} variant="secondary">
        <Columns3 size={15} aria-hidden />
        {t('列设置')}
      </Button>
    </Popover>
  )
}

type FilterProps<T> = {
  label: string
  rows: readonly T[]
  read: (row: T) => string
  value: readonly string[]
  apply: (value: string[]) => void
}

export function TableFilter<T>({ label, rows, read, value, apply }: FilterProps<T>) {
  const { t } = useYuaniLocale()
  const title = t('筛选{label}', { label })
  const [open, toggle] = useState(false)
  const [query, search] = useState('')
  const [draft, edit] = useState<string[]>([])
  const counts = new Map<string, number>()
  if (open) {
    for (const row of rows) {
      const option = read(row)
      counts.set(option, (counts.get(option) ?? 0) + 1)
    }
    for (const selected of value) if (!counts.has(selected)) counts.set(selected, 0)
  }
  const options = [...counts].filter(([text]) => text.toLowerCase().includes(query.trim().toLowerCase()))
  return (
    <Popover
      title={title}
      width={226}
      open={open}
      onOpenChange={(next) => {
        if (next) {
          edit([...value])
          search('')
        }
        toggle(next)
      }}
      content={(close) =>
        open && (
          <span className="yta-filter-panel">
            {counts.size > 6 && (
              <input
                className="yuani-input"
                type="search"
                value={query}
                aria-label={t('搜索筛选值')}
                placeholder={t('搜索筛选值')}
                onChange={(e) => search(e.currentTarget.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') e.preventDefault()
                }}
              />
            )}
            <span className="yta-options">
              {!options.length && <span role="status">{t('没有可选值')}</span>}
              {options.map(([option, count]) => (
                <label key={option}>
                  <input
                    type="checkbox"
                    className="yuani-checkbox"
                    checked={draft.includes(option)}
                    onChange={(e) =>
                      edit(
                        e.currentTarget.checked
                          ? [...draft, option]
                          : draft.filter((item) => item !== option),
                      )
                    }
                  />
                  <span>{option || t('空值')}</span>
                  <small aria-hidden>{count}</small>
                </label>
              ))}
            </span>
            <span className="yta-filter-tools">
              <button
                type="button"
                className="yta-link"
                onClick={() => {
                  apply([])
                  close()
                }}
              >
                {t('重置')}
              </button>
              <button
                type="button"
                className="yuani-button yuani-button--primary"
                onClick={() => {
                  apply(draft)
                  close()
                }}
              >
                {t('应用')}{draft.length ? ' (' + draft.length + ')' : ''}
              </button>
            </span>
          </span>
        )
      }
    >
      <button
        type="button"
        className="yta-icon"
        aria-label={value.length ? t('筛选{label}，已选 {count} 项', { label, count: value.length }) : title}
        data-active={!!value.length || undefined}
        title={title}
      >
        <Filter size={14} aria-hidden />
      </button>
    </Popover>
  )
}

type HandleProps<T> = { index: number; label: string; layout: ReturnType<typeof useTableLayout<T>> }

export function TableGrip<T>({ index, label, layout }: HandleProps<T>) {
  const { t } = useYuaniLocale()
  return (
    <button
      type="button"
      className="yta-icon yta-grip"
      aria-label={t('移动{label}列，按左右方向键调整顺序', { label })}
      title={t('拖动或按左右方向键移动列')}
      disabled={!layout.movable(index, index - 1) && !layout.movable(index, index + 1)}
      onPointerDown={(e) => layout.drag(index, e)}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        layout.move(index, index + (e.key === 'ArrowLeft' ? -1 : 1))
      }}
    >
      <GripVertical size={15} aria-hidden />
    </button>
  )
}

export function TableResize<T>({ index, label, layout }: HandleProps<T>) {
  const { t } = useYuaniLocale()
  const start = useRef<{ x: number; width: number } | null>(null)
  const column = layout.tracks[index]
  const { min, max } = widthRange(column)
  const size = layout.width(column)
  return (
    <span
      className="yta-resize"
      role="separator"
      tabIndex={0}
      aria-orientation="vertical"
      aria-label={t('调整{label}列宽', { label })}
      aria-valuemin={min}
      aria-valuemax={max}
      aria-valuenow={typeof size === 'number' ? size : undefined}
      title={t('拖动或按左右方向键调整列宽，双击或按 Enter 恢复')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && start.current) {
          start.current = null
          layout.cancelResize()
          return
        }
        if (e.key === 'Enter') return layout.resize(index)
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return
        e.preventDefault()
        layout.resize(
          index,
          e.currentTarget.closest('th')!.offsetWidth +
            (e.key === 'ArrowLeft' ? -1 : 1) * (e.shiftKey ? 32 : 8),
        )
      }}
      onDoubleClick={() => layout.resize(index)}
      onPointerDown={(e) => {
        if (e.button !== 0) return
        start.current = { x: e.clientX, width: e.currentTarget.closest('th')!.offsetWidth }
        e.currentTarget.setPointerCapture(e.pointerId)
      }}
      onPointerMove={(e) => {
        const point = start.current
        if (point && e.currentTarget.hasPointerCapture(e.pointerId))
          layout.resize(index, point.width + e.clientX - point.x, true)
      }}
      onPointerUp={(e) => {
        const point = start.current
        if (!point) return
        start.current = null
        if (e.clientX !== point.x) layout.resize(index, point.width + e.clientX - point.x)
        else layout.cancelResize()
      }}
      onLostPointerCapture={() => {
        if (!start.current) return
        start.current = null
        layout.cancelResize()
      }}
    />
  )
}
