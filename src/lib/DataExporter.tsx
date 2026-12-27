import { useState, useLayoutEffect, useRef, useMemo } from 'react'
import { ArrowUp, ArrowDown, Download, CheckCircle2 } from 'lucide-react'
import { Button, Badge, Checkbox, Input } from './Elements.tsx'
import { Select } from './Select.tsx'
import { Progress } from './Progress.tsx'
import { reducedMotion } from './motion.ts'
import { TransferPreview } from './TransferPreview.tsx'
import {
  buildExport,
  downloadTransfer,
  projectColumns,
  selectRows,
  type TransferRange,
  type TransferFormat,
} from './transferModel.ts'
import type { Dataset } from './tabular.ts'

export type DataExporterProps = {
  data: Dataset
  filtered?: readonly number[]
  selected?: readonly number[]
  defaultRange?: TransferRange
  defaultFormat?: TransferFormat
  filename?: string
  columns?: readonly string[]
  disabled?: boolean
  busy?: boolean
  onExport?: (data: Dataset, format: TransferFormat) => void
  'aria-label'?: string
}
const formatLabels = {
  csv: 'CSV · 通用表格',
  tsv: 'TSV · 制表符',
  json: 'JSON · 行对象',
  xlsx: 'Excel · XLSX',
}

export function DataExporter({
  data,
  filtered,
  selected,
  defaultRange,
  defaultFormat = 'csv',
  filename = '导出数据',
  columns,
  disabled,
  busy,
  onExport,
  'aria-label': label = '导出数据',
}: DataExporterProps) {
  const [format, setFormat] = useState<TransferFormat>(defaultFormat)
  const [range, setRange] = useState<TransferRange>(defaultRange ?? (filtered ? 'filtered' : 'all'))
  const [name, setName] = useState(filename)
  const [order, setOrder] = useState<string[]>([])
  const [hidden, setHidden] = useState<string[]>([])
  const [percent, setPercent] = useState<number>()
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const request = useRef<AbortController | null>(null)
  useLayoutEffect(
    () => () => {
      request.current?.abort()
    },
    [],
  )
  const available = Array.from(new Set(columns ?? data.columns)).filter((c) => data.columns.includes(c))
  const names = [...new Set([...order, ...available])].filter((n) => available.includes(n))
  const chosen = names.filter((n) => !hidden.includes(n))
  const list = useRef<HTMLDivElement>(null)
  const positions = useRef(new Map<Element, number>())
  const layout = JSON.stringify(names)
  useLayoutEffect(() => {
    const el = list.current
    if (!el) return
    const next = new Map<Element, number>()
    const motion = !reducedMotion(el)
    for (const child of Array.from(el.children)) {
      const y = (child as HTMLElement).offsetTop
      const last = positions.current.get(child)
      if (motion && last !== undefined && last !== y) {
        child.animate?.(
          [{ transform: 'translateY(' + (last - y) + 'px)' }, { transform: 'translateY(0)' }],
          {
            duration: 220,
            easing: 'cubic-bezier(.2,.8,.2,1)',
          },
        )
      }
      next.set(child, y)
    }
    positions.current = next
  }, [layout])
  useLayoutEffect(() => {
    if (request.current) cancel()
  }, [disabled, busy, layout, data])
  const filteredRows = useMemo(() => selectRows(data, filtered), [data, filtered])
  const selectedRows = useMemo(() => selectRows(data, selected ?? []), [data, selected])
  const rows =
    range === 'all'
      ? data.rows
      : range === 'filtered'
        ? filtered === undefined
          ? []
          : filteredRows
        : selectedRows
  const preview = projectColumns(data, chosen, rows.slice(0, 5))
  const locked = !!(disabled || busy || percent !== undefined)
  const count = rows.length
  function clear() {
    setMessage('')
    setError('')
  }
  function move(index: number, by: number) {
    const next = names.slice()
    next.splice(index + by, 0, ...next.splice(index, 1))
    setOrder(next)
    clear()
  }
  async function start() {
    if (locked || !count || !chosen.length || request.current) return
    const controller = new AbortController()
    request.current = controller
    clear()
    try {
      const subset = projectColumns(data, chosen, rows)
      const blob = await buildExport(subset, format, setPercent, controller.signal)
      if (controller.signal.aborted) return
      const actual = downloadTransfer(blob, name, format)
      setMessage('已生成 ' + actual + ' · ' + count + ' 行 / ' + chosen.length + ' 列')
      onExport?.(subset, format)
    } catch (error) {
      if (!controller.signal.aborted) setError(error instanceof Error ? error.message : '生成文件失败')
    } finally {
      if (request.current === controller) {
        request.current = null
        setPercent(undefined)
      }
    }
  }
  function cancel() {
    request.current?.abort()
    request.current = null
    setPercent(undefined)
    setMessage('已取消导出')
  }
  return (
    <section className="yuani-transfer" aria-label={label} aria-busy={busy || percent !== undefined}>
      <fieldset disabled={locked} className="yuani-transfer-panel">
        <div className="yuani-transfer-fields">
          <label className="yuani-transfer-field">
            导出范围
            <Select
              aria-label="导出范围"
              value={range}
              onChange={(event) => {
                setRange(event.currentTarget.value as TransferRange)
                clear()
              }}
            >
              <option value="all">全部 · {data.rows.length} 行</option>
              {filtered !== undefined && (
                <option value="filtered">筛选结果 · {filteredRows.length} 行</option>
              )}
              {selected !== undefined && (
                <option value="selected">已选记录 · {selectedRows.length} 行</option>
              )}
            </Select>
          </label>
          <label className="yuani-transfer-field">
            文件格式
            <Select
              aria-label="文件格式"
              value={format}
              onChange={(event) => {
                setFormat(event.currentTarget.value as TransferFormat)
                clear()
              }}
            >
              {Object.entries(formatLabels).map(([k, v]) => (
                <option key={k} value={k}>
                  {v}
                </option>
              ))}
            </Select>
          </label>
        </div>
        <label className="yuani-transfer-field">
          文件名
          <Input
            value={name}
            maxLength={100}
            aria-label="文件名"
            onChange={(event) => {
              setName(event.currentTarget.value)
              clear()
            }}
          />
        </label>
        <div className="yuani-transfer-row">
          <strong>导出列</strong>
          <Badge tone="primary">
            {chosen.length} / {names.length}
          </Badge>
          <Button
            variant="secondary"
            onClick={() => {
              setHidden(chosen.length === names.length ? names : [])
              clear()
            }}
          >
            {chosen.length === names.length ? '取消全选' : '全选'}
          </Button>
          <Button
            variant="secondary"
            onClick={() => {
              setHidden([])
              setOrder([])
              clear()
            }}
          >
            恢复顺序
          </Button>
        </div>
        <div ref={list} className="yuani-transfer-list" role="group" aria-label="导出字段与顺序">
          {names.map((column, index) => (
            <div
              className="yuani-transfer-item"
              key={column}
              data-hidden={hidden.includes(column) || undefined}
            >
              <label className="yuani-transfer-inline">
                <Checkbox
                  checked={!hidden.includes(column)}
                  aria-label={'导出' + column}
                  onChange={(e) => {
                    setHidden(
                      e.currentTarget.checked ? hidden.filter((n) => n !== column) : [...hidden, column],
                    )
                    clear()
                  }}
                />
                {column}
              </label>
              <Button
                variant="secondary"
                disabled={!index}
                aria-label={'上移' + column}
                onClick={() => move(index, -1)}
              >
                <ArrowUp size={15} aria-hidden />
              </Button>
              <Button
                variant="secondary"
                disabled={index === names.length - 1}
                aria-label={'下移' + column}
                onClick={() => move(index, 1)}
              >
                <ArrowDown size={15} aria-hidden />
              </Button>
            </div>
          ))}
        </div>
        {chosen.length && count ? (
          <TransferPreview data={preview} total={count} />
        ) : (
          <small role="status">
            {!chosen.length ? '请至少选择一个导出列。' : '当前范围内没有记录，请调整导出范围。'}
          </small>
        )}
        <Button disabled={!chosen.length || !count || !name.trim()} onClick={() => void start()}>
          <Download size={16} aria-hidden />
          导出 {count} 行 · {format.toUpperCase()}
        </Button>
      </fieldset>
      {(percent !== undefined || busy) && (
        <div className="yuani-transfer-row">
          <Progress value={percent} aria-label="生成文件" />
          {percent !== undefined && (
            <Button variant="secondary" onClick={cancel}>
              取消导出
            </Button>
          )}
        </div>
      )}
      {message && (
        <div className="yuani-transfer-result" role="status">
          <CheckCircle2 size={17} aria-hidden />
          {message}
        </div>
      )}
      {error && (
        <div className="yuani-transfer-error" role="alert">
          {error}
        </div>
      )}
    </section>
  )
}
