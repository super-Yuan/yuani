import { useYuaniLocale } from './localeContext.ts'
import { reducedMotion } from './motion.ts'
import {
  Fragment,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type Key,
  type ReactNode,
} from 'react'
import { ChevronDown, ChevronUp } from 'lucide-react'
import { NamedViews, type ViewManager } from './NamedViews.tsx'
import { useTableRange, type PasteHandler, type TableCellRange } from './TableRange.ts'
import { ColumnSettings, TableFilter, TableGrip, TableResize } from './TableControls.tsx'
import { useTableLayout } from './TableLayout.ts'
import { cellSpans, columnGroups, tableView, type SortOrder } from './TableModel.ts'
import { useTableSelection } from './TableSelection.ts'

export type BaseTableColumn<T> = {
  key: string
  title: ReactNode
  render: (row: T) => ReactNode
  sort?: (a: T, b: T) => number
  align?: 'left' | 'center' | 'right'
  width?: CSSProperties['width']
}

export type TableColumn<T> = BaseTableColumn<T> & {
  fixed?: 'left' | 'right'
  group?: string
  minWidth?: number
  maxWidth?: number
  filter?: (row: T) => string
  span?: (row: T, index: number, visible: readonly T[]) => { rowSpan?: number; colSpan?: number } | undefined
  summary?: (visible: readonly T[]) => ReactNode
}

export type TableRowSelection<T> = {
  selectedKeys?: readonly Key[]
  defaultSelectedKeys?: readonly Key[]
  onChange?: (keys: Key[], rows: T[]) => void
  disabled?: (row: T) => boolean
  label?: (row: T) => string
  actions?: (selected: T[], clear: () => void) => ReactNode
}

export type TableFilters = Record<string, readonly string[]>

export type BaseTableProps<T> = Omit<ComponentPropsWithRef<'table'>, 'children'> & {
  rows: readonly T[]
  columns: readonly BaseTableColumn<T>[]
  rowKey: (row: T) => Key
  density?: 'regular' | 'compact'
  empty?: ReactNode
}

export type TableView = {
  columnOrder: string[]
  fixedColumns?: Record<string, 'left' | 'right'>
  columnWidths: Record<string, number>
  hiddenColumns: string[]
  filters: TableFilters
  sortOrders: SortOrder[]
  density: 'regular' | 'compact'
}

export type RegularTableProps<T> = Omit<BaseTableProps<T>, 'columns'> & {
  columns: readonly TableColumn<T>[]
  stickyHeader?: boolean
  maxHeight?: CSSProperties['maxHeight']
  rowSelection?: boolean | TableRowSelection<T>
  filters?: TableFilters
  defaultFilters?: TableFilters
  onFiltersChange?: (filters: TableFilters) => void
  reorderable?: boolean
  columnOrder?: readonly string[]
  onColumnOrderChange?: (keys: string[]) => void
  resizable?: boolean
  columnWidths?: Record<string, number>
  onColumnWidthsChange?: (widths: Record<string, number>) => void
  hiddenColumns?: readonly string[]
  defaultHiddenColumns?: readonly string[]
  onHiddenColumnsChange?: (keys: string[]) => void
  columnSettings?: boolean
  columnPinning?: boolean
  fixedColumns?: Record<string, 'left' | 'right'>
  defaultFixedColumns?: Record<string, 'left' | 'right'>
  onFixedColumnsChange?: (fixed: Record<string, 'left' | 'right'>) => void
  manualFiltering?: boolean
  renderExpanded?: (row: T) => ReactNode
  rowExpandable?: (row: T) => boolean
  expandMode?: 'single' | 'multiple'
  expandedKeys?: readonly Key[]
  defaultExpandedKeys?: readonly Key[]
  onExpandedKeysChange?: (keys: Key[]) => void
  multiSort?: boolean
  manualSorting?: boolean
  sortOrders?: readonly SortOrder[]
  defaultSortOrders?: readonly SortOrder[]
  onSortOrdersChange?: (orders: SortOrder[]) => void
  viewManager?: ViewManager<TableView>
  cellSelection?: boolean
  onCellSelectionChange?: (range: TableCellRange | undefined) => void
}

// Measure before animating so changing row or column order preserves focus.
function useTableMotion(visible: readonly unknown[], layoutKey: string, reorderable: boolean) {
  const body = useRef<HTMLTableSectionElement>(null)
  const positions = useRef(new Map<HTMLElement, number>())
  const previous = useRef(layoutKey)
  useLayoutEffect(() => {
    const list = body.current!
    if (reducedMotion(list) || !list.offsetHeight) {
      positions.current.clear()
      return
    }
    const next = new Map<HTMLElement, number>()
    for (const row of list.rows) {
      next.set(row, row.offsetTop)
      if (reorderable) for (const cell of row.cells) next.set(cell, cell.offsetLeft)
    }
    if (reorderable) {
      for (const row of list.closest('table')!.tHead!.rows)
        for (const cell of row.cells) next.set(cell, cell.offsetLeft)
    }
    const style = getComputedStyle(list)
    const easing = style.getPropertyValue('--yuani-ease-out').trim() || 'ease-out'
    const time = style.getPropertyValue('--yuani-duration-slow').trim()
    const duration = parseFloat(time) * (time.endsWith('ms') ? 1 : 1000)
    for (const [node, offset] of next) {
      const horizontal = node.tagName !== 'TR'
      if (horizontal && previous.current === layoutKey) continue
      const from = positions.current.get(node)
      if (from === undefined || from === offset) continue
      const transform = (horizontal ? 'translateX(' : 'translateY(') + (from - offset) + 'px)'
      node.animate?.([{ transform }, { transform: 'none' }], {
        duration: Number.isFinite(duration) ? Math.max(0, duration) : 360,
        easing,
      })
    }
    previous.current = layoutKey
    positions.current = next
  }, [visible, layoutKey, reorderable])
  return body
}

export function RegularTable<T>({
  rows,
  columns: definitions,
  rowKey,
  density = 'regular',
  empty: emptyProp,
  className,
  style,
  maxHeight,
  stickyHeader = maxHeight != null,
  rowSelection,
  filters,
  defaultFilters = {},
  onFiltersChange,
  reorderable = false,
  columnOrder,
  onColumnOrderChange,
  resizable = false,
  columnWidths,
  onColumnWidthsChange,
  columnSettings = false,
  columnPinning = false,
  fixedColumns,
  defaultFixedColumns,
  onFixedColumnsChange,
  manualFiltering = false,
  hiddenColumns,
  defaultHiddenColumns = [],
  onHiddenColumnsChange,
  multiSort = false,
  manualSorting = false,
  sortOrders,
  defaultSortOrders = [],
  onSortOrdersChange,
  renderExpanded,
  rowExpandable,
  expandMode = 'multiple',
  expandedKeys,
  defaultExpandedKeys = [],
  onExpandedKeysChange,
  cellSelection = false,
  onCellSelectionChange,
  onCellsPaste,
  viewManager,
  ...props
}: RegularTableProps<T> & { onCellsPaste?: PasteHandler }) {
  const { t } = useYuaniLocale()
  const empty = emptyProp === undefined ? t('暂无数据') : emptyProp
  const [localOrders, setOrders] = useState(defaultSortOrders)
  const [localHidden, setHidden] = useState(defaultHiddenColumns)
  const [localExpanded, setExpanded] = useState(defaultExpandedKeys)
  const [viewDensity, resizeRows] = useState<TableView['density']>()
  const [localPins, setPins] = useState(defaultFixedColumns)
  const pins = fixedColumns ?? localPins
  const columns = !pins ? definitions : definitions.map(col => {
    const side = Object.hasOwn(pins, col.key) ? pins[col.key] : undefined
    return { ...col, fixed: side === 'left' || side === 'right' ? side : undefined }
  })
  const currentPins = Object.fromEntries(columns.flatMap(col =>
    col.fixed ? [[col.key, col.fixed] as const] : []))
  function applyPins(next: Record<string, 'left' | 'right'>) {
    if (fixedColumns === undefined) setPins(next)
    onFixedColumnsChange?.(next)
  }
  function changePin(key: string, side: 'left' | 'right') {
    const next = { ...currentPins }
    if (next[key] === side) delete next[key]
    else return applyPins({ ...next, [key]: side })
    applyPins(next)
  }
  const allExpanded = expandedKeys ?? localExpanded
  const expanded = expandMode === 'single' ? allExpanded.slice(0, 1) : allExpanded
  const orders = (sortOrders ?? localOrders)
    .filter((o) => columns.some((col) => col.key === o.key && col.sort))
    .slice(0, multiSort ? columns.length : 1)
  const hidden = columns
    .filter((col) => (hiddenColumns ?? localHidden).includes(col.key))
    .map((col) => col.key)
  if (hidden.length === columns.length) hidden.shift()
  function hide(keys: string[]) {
    if (hiddenColumns === undefined) setHidden(keys)
    onHiddenColumnsChange?.(keys)
  }
  function sort(next: SortOrder[]) {
    if (sortOrders === undefined) setOrders(next)
    onSortOrdersChange?.(next)
  }
  function expand(key: Key) {
    const next = expanded.includes(key) ? expanded.filter((k) => k !== key)
      : expandMode === 'single' ? [key] : [...expanded, key]
    if (expandedKeys === undefined) setExpanded(next)
    onExpandedKeysChange?.(next)
  }
  const [localFilters, setFilters] = useState(defaultFilters)
  const active = filters ?? localFilters
  const visible = tableView(rows, columns, manualFiltering ? {} : active, manualSorting ? undefined : orders)
  const selection = useTableSelection(rowSelection, rows, visible, rowKey)
  const layout = useTableLayout({
    columns,
    hiddenColumns: hidden,
    rowSelection,
    reorderable,
    columnOrder,
    onColumnOrderChange,
    resizable,
    columnWidths,
    onColumnWidthsChange,
  })
  const { tracks, pinned, pin, width } = layout
  const body = useTableMotion(visible, layout.layoutKey, reorderable || columnPinning)
  const grid = useTableRange(cellSelection, visible, tracks, rowKey, onCellSelectionChange, onCellsPaste)
  const grouped = tracks.some((col) => col.group)
  const currentDensity = viewManager && viewDensity ? viewDensity : density
  function readView(): TableView {
    return {
      columnOrder: [...layout.order],
      ...((columnPinning || pins) ? { fixedColumns: currentPins } : {}),
      columnWidths: { ...layout.widths },
      hiddenColumns: [...hidden],
      filters: Object.fromEntries(Object.entries(active).map(([key, values]) => [key, [...values]])),
      sortOrders: orders.map((order) => ({ ...order })),
      density: currentDensity,
    }
  }
  const initial = useRef<TableView | undefined>(undefined)
  if (viewManager && !initial.current) initial.current = readView()
  function applyView(view: TableView) {
    const keyExists = (key: string) => columns.some((col) => col.key === key)
    if (
      view.hiddenColumns.some((key) => !keyExists(key)) ||
      view.columnOrder.some((key) => !keyExists(key)) ||
      (view.fixedColumns && Object.keys(view.fixedColumns).some((key) => !keyExists(key))) ||
      Object.keys(view.filters).some((key) => !columns.some((col) => col.key === key && col.filter)) ||
      view.sortOrders.some((o) => !columns.some((col) => col.key === o.key && col.sort))
    )
      throw Error(t('视图中的列或筛选方式已变化，请重新保存。'))
    layout.restore([...view.columnOrder], { ...view.columnWidths })
    if (view.fixedColumns) applyPins({ ...view.fixedColumns })
    hide([...view.hiddenColumns])
    applyFilters({ ...view.filters })
    sort([...view.sortOrders])
    resizeRows(view.density)
    grid.clear()
  }
  const spanAt = cellSpans(visible, tracks)
  const height = maxHeight ?? (stickyHeader ? 360 : undefined)
  const selectPin = pinned ? 'left' : undefined
  const activeFilter = columns.some(
    (col) => col.filter && Object.hasOwn(active, col.key) && active[col.key]?.length,
  )

  function applyFilters(next: TableFilters) {
    if (filters === undefined) setFilters(next)
    onFiltersChange?.(next)
    if (layout.frame.current) layout.frame.current.scrollTop = 0
  }

  function toggle(key: string) {
    const previous = orders.find((o) => o.key === key)
    if (!previous) sort([...(multiSort ? orders : []), { key, direction: 'ascending' }])
    else if (previous.direction === 'ascending')
      sort(orders.map((o) => (o.key === key ? { key, direction: 'descending' } : o)))
    else sort(orders.filter((o) => o.key !== key))
  }

  function heading(col: TableColumn<T>, index: number) {
    const label = typeof col.title === 'string' ? col.title : col.key
    const priority = orders.findIndex((o) => o.key === col.key)
    const title = col.sort ? (
      <button type="button" className="yuani-table-sort" onClick={() => toggle(col.key)}>
        {col.title}
        {multiSort && priority !== -1 && (
          <small className="yta-priority" aria-label={t('排序优先级 {priority}', { priority: priority + 1 })}>
            {priority + 1}
          </small>
        )}
        <span aria-hidden>
          <ChevronUp size={13} />
          <ChevronDown size={13} />
        </span>
      </button>
    ) : (
      col.title
    )
    return (
      <th
        key={col.key}
        scope="col"
        data-leaf={index}
        data-column={col.key}
        rowSpan={grouped && !col.group ? 2 : undefined}
        data-pin={col.fixed}
        style={{ textAlign: col.align, width: width(col), ...pin(index) }}
        aria-sort={orders[priority]?.direction}
      >
        {reorderable || col.filter || resizable ? (
          <span className="yta-heading">
            {reorderable && <TableGrip label={label} index={index} layout={layout} />}
            <span className="yta-title">{title}</span>
            {col.filter && (
              <TableFilter
                label={label}
                rows={rows}
                read={col.filter}
                value={Object.hasOwn(active, col.key) ? active[col.key] : []}
                apply={(values) => {
                  const next = { ...active, [col.key]: values }
                  if (!values.length) delete next[col.key]
                  applyFilters(next)
                }}
              />
            )}
            {resizable && <TableResize label={label} index={index} layout={layout} />}
          </span>
        ) : (
          title
        )}
      </th>
    )
  }

  const table = (
    <div
      className="yuani-table-frame"
      data-density={currentDensity}
      ref={layout.frame}
      style={height != null ? { maxHeight: height, overflowY: 'auto' } : undefined}
    >
      <table
        {...props}
        style={{ ...layout.tableStyle, ...style }}
        className={['yuani-table', className].filter(Boolean).join(' ')}
        data-sticky={stickyHeader || undefined}
        data-sized={!!layout.tableStyle.tableLayout || undefined}
      >
        {grouped && (
          <colgroup>
            {rowSelection && <col style={{ width: 44 }} />}
            {tracks.map((col) => (
              <col key={col.key} style={{ width: width(col) }} />
            ))}
          </colgroup>
        )}
        <thead>
          <tr>
            {rowSelection && (
              <th
                scope="col"
                data-leaf={-1}
                className="yta-choice"
                rowSpan={grouped ? 2 : undefined}
                data-pin={selectPin}
                style={pin(-1)}
              >
                <input
                  type="checkbox"
                  className="yuani-checkbox"
                  aria-label={t('全选可见行')}
                  disabled={selection.empty}
                  checked={selection.all}
                  ref={(node) => {
                    if (node) node.indeterminate = selection.partial
                  }}
                  onClick={(e) => e.stopPropagation()}
                  onChange={selection.toggleAll}
                />
              </th>
            )}
            {grouped
              ? columnGroups(tracks).map(({ start, end }) => {
                  const col = tracks[start]
                  return col.group ? (
                    <th
                      key={'group-' + col.key}
                      scope="colgroup"
                      colSpan={end - start + 1}
                      data-pin={col.fixed}
                      style={pin(start, end)}
                    >
                      {col.group}
                    </th>
                  ) : (
                    heading(col, start)
                  )
                })
              : tracks.map(heading)}
          </tr>
          {grouped && <tr>{tracks.map((col, index) => (col.group ? heading(col, index) : null))}</tr>}
        </thead>
        <tbody ref={body}>
          {visible.map((row, y) => {
            const key = rowKey(row)
            const checked = selection.keys.has(key)
            const expandable = !!renderExpanded && (!rowExpandable || rowExpandable(row))
            const open = expandable && expanded.includes(key)
            return (
              <Fragment key={key}>
                <tr data-row-key={String(key)} data-selected={(rowSelection && checked) || undefined}>
                  {rowSelection && (
                    <td
                      className="yta-choice"
                      data-pin={selectPin}
                      style={pin(-1)}
                      onClick={(e) => e.stopPropagation()}
                    >
                      <input
                        type="checkbox"
                        className="yuani-checkbox"
                        aria-label={t('选择{item}', { item: String(selection.label(row)) })}
                        checked={checked}
                        disabled={!selection.enabled(row)}
                        onChange={(e) => selection.toggle(key, e.currentTarget.checked)}
                      />
                    </td>
                  )}
                  {tracks.map((col, x) => {
                    const span = spanAt(y, x)
                    if (!span) return null
                    return (
                      <td
                        key={col.key}
                        data-pin={col.fixed}
                        {...span}
                        {...grid.cell(y, x)}
                        style={{ textAlign: col.align, ...pin(x, x + (span.colSpan ?? 1) - 1) }}
                      >
                        {x === 0 && expandable && (
                          <button
                            type="button"
                            className="yta-icon yta-expand"
                            aria-expanded={open}
                            aria-label={t(open ? '收起行 {row}' : '展开行 {row}', { row: String(key) })}
                            onClick={(e) => {
                              e.stopPropagation()
                              expand(key)
                            }}
                          >
                            <ChevronDown size={15} aria-hidden />
                          </button>
                        )}
                        {col.render(row)}
                      </td>
                    )
                  })}
                </tr>
                {renderExpanded && open && (
                  <tr className="yta-expanded">
                    <td colSpan={tracks.length + Number(!!rowSelection)}>
                      <div>{renderExpanded(row)}</div>
                    </td>
                  </tr>
                )}
              </Fragment>
            )
          })}
          {!visible.length && (
            <tr>
              <td colSpan={tracks.length + Number(!!rowSelection) || 1} className="yuani-table-empty">
                {empty}
                {activeFilter && (
                  <button type="button" className="yta-link" onClick={() => applyFilters({})}>
                    {t('清除筛选')}
                  </button>
                )}
              </td>
            </tr>
          )}
        </tbody>
        {tracks.some((col) => col.summary) && (
          <tfoot>
            <tr>
              {rowSelection && <td className="yta-choice" data-pin={selectPin} style={pin(-1)} />}
              {tracks.map((col, i) => (
                <td key={col.key} data-pin={col.fixed} style={{ textAlign: col.align, ...pin(i) }}>
                  {col.summary?.(visible)}
                </td>
              ))}
            </tr>
          </tfoot>
        )}
      </table>
    </div>
  )
  if (
    !rowSelection &&
    !reorderable &&
    !resizable &&
    !columnSettings &&
    !columnPinning &&
    !viewManager &&
    !cellSelection &&
    !multiSort
  )
    return table
  return (
    <div className="yta-wrap">
      {(viewManager || columnSettings || columnPinning || (multiSort && orders.length > 0)) && (
        <div className="yta-config">
          {viewManager && (
            <NamedViews
              manager={viewManager}
              read={readView}
              apply={applyView}
              reset={() => applyView(initial.current!)}
            />
          )}
          {(columnSettings || columnPinning) && (
            <ColumnSettings columns={columns} hidden={hidden} onChange={hide}
              onPin={columnPinning ? changePin : undefined} />
          )}
          {viewManager && (
            <button
              type="button"
              className="yta-link"
              aria-pressed={currentDensity === 'compact'}
              onClick={() => resizeRows(currentDensity === 'compact' ? 'regular' : 'compact')}
            >
              {t(currentDensity === 'compact' ? '标准行高' : '紧凑行高')}
            </button>
          )}
          {multiSort && orders.length > 0 && (
            <button type="button" className="yta-link" onClick={() => sort([])}>
              {t('清除排序')} · {orders.length}
            </button>
          )}
          {hidden.some((key) => Object.hasOwn(active, key) && active[key]?.length > 0) && (
            <button type="button" className="yta-link" onClick={() => applyFilters({})}>
              {t('清除筛选')}
            </button>
          )}
        </div>
      )}
      {rowSelection && selection.count > 0 && (
        <div className="yta-batch">
          <strong role="status">{t('已选 {count} 项', { count: selection.count })}</strong>
          <button type="button" className="yta-link" onClick={selection.clear}>
            {t('取消选择')}
          </button>
          {selection.actions?.(selection.selected, selection.clear)}
        </div>
      )}
      {table}
      {cellSelection && (
        <div className="yta-range-tools">
          {grid.range ? (
            <>
              <span role="status">
                {t('{rows} 行 × {columns} 列', {
                  rows: grid.range.rowKeys.length,
                  columns: grid.range.columnKeys.length,
                })}
              </span>
              <button
                className="yta-link"
                type="button"
                aria-pressed={grid.extending}
                onClick={() => grid.extend(!grid.extending)}
              >
                {t(grid.extending ? '点击终点' : '扩展选区')}
              </button>
              <button className="yta-link" type="button" onClick={grid.clear}>
                {t('清除选区')}
              </button>
            </>
          ) : (
            <span>{t('选择单元格，拖动或按 Shift + 方向键扩展')}</span>
          )}
          {grid.feedback?.error ? (
            <span role="alert">{grid.feedback.error}</span>
          ) : (
            grid.feedback && (
              <span role="status">{t('已写入 {count} 格', { count: grid.feedback.count })}</span>
            )
          )}
        </div>
      )}
      <span className="yta-live" role="status">
        {layout.message}
      </span>
    </div>
  )
}
