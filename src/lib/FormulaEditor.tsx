import { useId, useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  AlertCircle,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleCheck,
  Hash,
  RotateCcw,
  Sigma,
  Type,
} from 'lucide-react'
import { Button, Input } from './Elements.tsx'
import {
  calculateRows,
  compileFormula,
  formulaField,
  formulaFunctions,
  formulaLimits,
} from './formulaModel.ts'
import type { Dataset } from './tabular.ts'

export type FormulaEditorProps = {
  data: Dataset
  value?: string
  defaultValue?: string
  onChange?: (formula: string) => void
  onApply?: (values: string[], formula: string) => string | void | Promise<string | void>
  resultField?: string
  previewSize?: number
  disabled?: boolean
  readOnly?: boolean
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

function prepare(text: string, names: readonly string[], target?: string) {
  try {
    return { formula: compileFormula(text, names, target), error: '' }
  } catch (error) {
    return { formula: undefined, error: error instanceof Error ? error.message : '请检查公式' }
  }
}
type Status = { error?: string; note?: string; progress?: number }
const operators = [
  ['+', ' + '],
  ['−', ' - '],
  ['×', ' * '],
  ['÷', ' / '],
  ['( )', '('],
  ['>', ' > '],
  ['=', ' = '],
  [',', ', '],
] as const

export function FormulaEditor({
  data,
  value,
  defaultValue,
  onChange,
  onApply,
  resultField,
  previewSize = 3,
  disabled = false,
  readOnly = false,
  className,
  style,
  'aria-label': label = '公式编辑器',
}: FormulaEditorProps) {
  const id = useId()
  const input = useRef<HTMLTextAreaElement>(null)
  const cursor = useRef<number | undefined>(undefined)
  const revision = useRef(0)
  const pending = useRef(false)
  const columns = data.columns.filter((name) => name !== resultField)
  const first = columns.find((name) => data.numericColumns.includes(name)) ?? columns[0]
  const initial = useRef(value ?? defaultValue ?? (first ? formulaField(first) : ''))
  const [local, write] = useState(initial.current)
  const [bank, choose] = useState<'fields' | 'functions'>('fields')
  const [query, search] = useState('')
  const [inspected, inspect] = useState<string>('IF')
  const [page, navigate] = useState(0)
  const [status, report] = useState<Status>({})
  const busy = status.progress !== undefined
  const source = value ?? local
  const locked = disabled || readOnly || busy
  const signature = JSON.stringify(data.columns)
  const { formula, error } = useMemo(
    () => prepare(source, data.columns, resultField),
    [source, signature, resultField],
  )
  const size = Number.isFinite(previewSize) ? Math.max(1, Math.min(10, Math.trunc(previewSize))) : 3
  const pages = Math.ceil(data.rows.length / size)
  const current = Math.max(0, Math.min(page, pages - 1))
  const start = current * size
  const refs = (formula?.fields ?? []).map((name) => ({ name, index: data.columns.indexOf(name) }))
  const preview = formula
    ? data.rows.slice(start, start + size).map((row, offset) => {
        try {
          return { row, index: start + offset, text: String(formula.evaluate(row)), issue: '' }
        } catch (e) {
          return { row, index: start + offset, text: '', issue: e instanceof Error ? e.message : '计算失败' }
        }
      })
    : []
  const invalid = preview.some((item) => item.issue)
  const matches = columns.filter((name) =>
    name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  )
  const currentFunction = formulaFunctions.find((fn) => fn.name === inspected) ?? formulaFunctions[0]
  const canApply = !!onApply && !!formula && !locked && !!preview.length && !invalid

  useLayoutEffect(() => {
    if (cursor.current === undefined) return
    const pos = cursor.current
    cursor.current = undefined
    input.current?.focus({ preventScroll: true })
    input.current?.setSelectionRange(pos, pos)
  }, [source])
  // A batch may yield between chunks. Never dispatch its values after an input change or unmount.
  useLayoutEffect(() => {
    pending.current = false
    report((previous) => (previous.error || previous.note || previous.progress !== undefined ? {} : previous))
    return () => {
      revision.current++
    }
  }, [source, signature, resultField, data.rows, disabled, readOnly])

  function update(text: string) {
    if (locked) return
    if (text.length > formulaLimits.length) {
      report({ error: '公式最长 2,048 个字符。' })
      return
    }
    if (value === undefined) write(text)
    onChange?.(text)
  }
  function insert(prefix: string, suffix = '') {
    const editor = input.current
    if (!editor || locked) return
    const { selectionStart: a, selectionEnd: b } = editor
    const selected = suffix ? source.slice(a, b) : ''
    const chunk = prefix + selected + suffix
    const next = source.slice(0, a) + chunk + source.slice(b)
    if (next.length <= formulaLimits.length) {
      const pos = a + prefix.length + selected.length
      if (next !== source) cursor.current = pos
      else {
        editor.focus()
        editor.setSelectionRange(pos, pos)
      }
    }
    update(next)
  }
  async function apply() {
    if (!canApply || !onApply || !formula || pending.current) return
    pending.current = true
    const epoch = revision.current
    const active = () => epoch === revision.current
    report({ progress: 0 })
    try {
      const result = await calculateRows(formula.evaluate, data.rows, active, (done) =>
        report({ progress: done }),
      )
      if (!active() || !result) return
      if (result.values === undefined) {
        navigate(Math.floor(result.index / size))
        report({ error: '第 ' + (result.index + 1) + ' 行，' + result.error + '。本次未提交。' })
        return
      }
      const rejected = await onApply(result.values, source)
      if (active())
        report(rejected ? { error: rejected } : { note: '已提交 ' + result.values.length + ' 行结果' })
    } catch (e) {
      if (active()) report({ error: e instanceof Error ? e.message : '提交失败，请重试' })
    } finally {
      if (active()) pending.current = false
    }
  }
  return (
    <div
      className={['yuani-formula-editor', className].filter(Boolean).join(' ')}
      style={style}
      role="group"
      aria-label={label}
      aria-disabled={disabled}
      aria-busy={busy}
    >
      <div className="yfe-top">
        <label htmlFor={id}>
          <Sigma size={16} aria-hidden />
          计算公式
        </label>
        <span className="yfe-check" role="status" data-invalid={!!error || invalid}>
          {error || invalid ? <AlertCircle size={14} aria-hidden /> : <CircleCheck size={14} aria-hidden />}
          {error ? '待完善' : invalid ? '试算异常' : refs.length + ' 个引用字段'}
        </span>
        {!readOnly && (
          <button
            type="button"
            className="yfe-icon"
            disabled={locked || source === initial.current}
            title="还原初始公式"
            aria-label="还原初始公式"
            onClick={() => update(initial.current)}
          >
            <RotateCcw size={15} aria-hidden />
          </button>
        )}
      </div>
      <div className="yfe-expression" data-invalid={!!error}>
        <textarea
          ref={input}
          id={id}
          spellCheck={false}
          value={source}
          rows={2}
          maxLength={formulaLimits.length}
          placeholder="输入公式，或从下方插入字段与函数"
          disabled={disabled}
          readOnly={readOnly || busy}
          aria-invalid={!!error}
          aria-describedby={error ? id + '-error' : undefined}
          onChange={(e) => update(e.currentTarget.value)}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing || e.key !== 'Enter' || !(e.ctrlKey || e.metaKey)) return
            e.preventDefault()
            void apply()
          }}
        />
        {!readOnly && (
          <div className="yfe-operators" role="group" aria-label="运算符">
            {operators.map(([mark, token]) => (
              <button
                type="button"
                key={mark}
                disabled={locked}
                aria-label={'插入 ' + mark}
                onClick={() => insert(token, token === '(' ? ')' : '')}
              >
                {mark}
              </button>
            ))}
          </div>
        )}
      </div>
      {error && (
        <div className="yfe-error" id={id + '-error'} role="alert">
          {error}
        </div>
      )}
      {!readOnly && (
        <div className="yfe-bank">
          <div className="yfe-toolbar">
            <button
              type="button"
              disabled={disabled}
              aria-pressed={bank === 'fields'}
              onClick={() => choose('fields')}
            >
              字段 · {columns.length}
            </button>
            <button
              type="button"
              disabled={disabled}
              aria-pressed={bank === 'functions'}
              onClick={() => choose('functions')}
            >
              函数
            </button>
            {bank === 'fields' && columns.length > 8 && (
              <Input
                aria-label="搜索公式字段"
                placeholder="搜索字段"
                value={query}
                disabled={disabled}
                onChange={(e) => search(e.currentTarget.value)}
              />
            )}
          </div>
          {bank === 'fields' ? (
            <div className="yfe-pills" key="fields" role="group" aria-label="可用字段">
              {matches.map((name) => (
                <button
                  type="button"
                  key={name}
                  disabled={locked}
                  data-used={!!formula?.fields.includes(name)}
                  aria-label={'插入字段 ' + name}
                  onClick={() => insert(formulaField(name))}
                >
                  {data.numericColumns.includes(name) ? (
                    <Hash size={13} aria-hidden />
                  ) : (
                    <Type size={13} aria-hidden />
                  )}
                  <span>{name}</span>
                </button>
              ))}
              {!matches.length && (
                <span role="status">{columns.length ? '没有匹配的字段' : '暂无可用字段'}</span>
              )}
            </div>
          ) : (
            <div className="yfe-library" key="functions">
              <div className="yfe-pills" role="group" aria-label="可用函数">
                {formulaFunctions.map((fn) => (
                  <button
                    type="button"
                    key={fn.name}
                    disabled={locked}
                    data-used={fn.name === inspected}
                    aria-label={'插入函数 ' + fn.name}
                    aria-describedby={id + '-guide'}
                    onMouseEnter={() => inspect(fn.name)}
                    onFocus={() => inspect(fn.name)}
                    onClick={() => {
                      inspect(fn.name)
                      insert(fn.name + '(', ')')
                    }}
                  >
                    {fn.name}
                  </button>
                ))}
              </div>
              <span id={id + '-guide'}>
                <code>{currentFunction.signature}</code> · {currentFunction.description}
              </span>
            </div>
          )}
        </div>
      )}
      <div className="yfe-preview">
        <div className="yfe-top">
          <strong>逐行试算</strong>
          <span>
            {preview.length ? start + 1 + '–' + (start + preview.length) + ' / ' : ''}
            {data.rows.length} 行
          </span>
          {pages > 1 && (
            <>
              <button
                type="button"
                className="yfe-icon"
                aria-label="上一页试算"
                disabled={disabled || !current || busy}
                onClick={() => navigate(current - 1)}
              >
                <ChevronLeft size={16} aria-hidden />
              </button>
              <button
                type="button"
                className="yfe-icon"
                aria-label="下一页试算"
                disabled={disabled || current >= pages - 1 || busy}
                onClick={() => navigate(current + 1)}
              >
                <ChevronRight size={16} aria-hidden />
              </button>
            </>
          )}
        </div>
        {preview.length ? (
          <div className="yfe-sheet" tabIndex={0} role="region" aria-label="试算结果">
            <table>
              <thead>
                <tr>
                  <th scope="col">行</th>
                  {refs.map((field) => (
                    <th scope="col" key={field.name}>
                      {field.name}
                    </th>
                  ))}
                  <th scope="col">{resultField || '结果'}</th>
                </tr>
              </thead>
              <tbody key={current}>
                {preview.map((item) => (
                  <tr key={item.index}>
                    <th scope="row">{item.index + 1}</th>
                    {refs.map((field) => (
                      <td key={field.name}>{item.row[field.index] || '—'}</td>
                    ))}
                    <td data-error={!!item.issue}>{item.issue || item.text || '空值'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="yfe-empty">{error ? '完善公式后即可查看试算结果' : '暂无可试算的数据'}</div>
        )}
      </div>
      {(status.error || status.note || (!readOnly && onApply)) && (
        <div className="yfe-bottom">
          {status.error ? (
            <span className="yfe-error" role="alert">
              {status.error}
            </span>
          ) : (
            <span role="status">
              {busy
                ? '正在计算 ' + status.progress + ' / ' + data.rows.length
                : status.note || '全部行校验通过后提交'}
            </span>
          )}
          {!readOnly && onApply && (
            <Button loading={busy} disabled={!canApply} onClick={() => void apply()}>
              <Check size={15} aria-hidden />
              应用公式
            </Button>
          )}
        </div>
      )}
    </div>
  )
}
