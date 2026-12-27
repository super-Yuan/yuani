import { useId, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import {
  Check,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  ScanText,
} from 'lucide-react'
import { Button, Input } from './Elements.tsx'

type ReviewStyle = {
  className?: string
  style?: CSSProperties
  disabled?: boolean
  'aria-label'?: string
}

export type ExtractionField = {
  key: string
  label: string
  aliases?: readonly string[]
  required?: boolean
  pattern?: RegExp
}
type Values = Record<string, string>
export type ExtractionSource = {
  id: string
  title?: string
  text: string
  confidence?: Readonly<Record<string, number>>
}
export type ExtractionResult = { id: string; values: Values }
export type ExtractionProps = ReviewStyle & {
  items?: readonly ExtractionSource[]
  onBatchConfirm?: (rows: ExtractionResult[]) => string | void
  confidence?: Readonly<Record<string, number>>
  text: string
  fields: readonly ExtractionField[]
  onExtract?: (text: string, fields: readonly ExtractionField[], signal: AbortSignal) => Promise<Values>
  onConfirm?: (values: Values) => void
  confirmLabel?: string
}

function localFields(text: string, fields: readonly ExtractionField[]) {
  const pairs = new Map<string, string>()
  for (const part of text.split(/[\n\r，,；;、|]+/)) {
    const match = part.match(/^\s*([^:=：]+?)\s*[:=：]\s*(.+)$/)
    if (match) pairs.set(match[1].trim().toLowerCase(), match[2].trim())
  }
  return Object.fromEntries(
    fields.map(({ key, label, aliases, pattern }) => {
      const found = pattern && new RegExp(pattern.source, pattern.flags).exec(text)
      const named = [label, key, ...(aliases ?? [])]
        .map((name) => pairs.get(name.trim().toLowerCase()))
        .find(Boolean)
      return [key, found?.[1] ?? found?.[0] ?? named ?? '']
    }),
  )
}

function scoreText(score?: number) {
  if (score === undefined || !Number.isFinite(score) || score < 0 || score > 100) return ''
  return Number((score > 1 ? score : score * 100).toFixed(1)) + '%'
}
function sourcePosition(text: string, value: string, field: ExtractionField) {
  if (!value) return -1
  // Prefer the named pair when two fields contain the same literal value.
  const names = [field.key, field.label, ...(field.aliases ?? [])].map((s) => s.trim().toLowerCase())
  let offset = 0
  let position = -1
  for (const part of text.split(/[\n\r，,；;、|]/)) {
    const sep = part.search(/[:=：]/)
    if (
      sep >= 0 &&
      names.includes(part.slice(0, sep).trim().toLowerCase()) &&
      part.slice(sep + 1).trim() === value
    )
      position = offset + part.indexOf(value, sep + 1)
    offset += part.length + 1
  }
  return position < 0 ? text.indexOf(value) : position
}

// A different source invalidates edits and cancels the previous request, even
// when the parent reconstructs the schema on every render.
export function Extraction(props: ExtractionProps) {
  const schema = props.fields.map(({ key, label, aliases, required, pattern }) => [
    key,
    label,
    aliases,
    required,
    pattern?.toString(),
  ])
  return (
    <ExtractionPanel
      key={JSON.stringify([
        props.text,
        props.items?.map((item) => [item.id, item.text]),
        schema,
        !!props.onExtract,
      ])}
      {...props}
    />
  )
}

function ExtractionPanel({
  text: singleText,
  fields,
  items,
  confidence,
  onBatchConfirm,
  disabled,
  onExtract,
  onConfirm,
  confirmLabel = '确认字段',
  className,
  style,
  'aria-label': label = '结构化提取',
}: ExtractionProps) {
  const uid = useId()
  const request = useRef<AbortController | null>(null)
  const [phase, update] = useState<'ready' | 'loading' | 'regenerating' | 'error' | 'review' | 'done'>(
    'ready',
  )
  const sources: readonly ExtractionSource[] = items ?? [{ id: 'single', text: singleText, confidence }]
  const batch = items !== undefined
  const [position, move] = useState(0)
  const [drafts, edit] = useState<Values[]>()
  const [initial, snapshot] = useState<Values[]>()
  const [selected, locate] = useState(-1)
  const [finished, setFinished] = useState(0)
  const [issue, fail] = useState('')
  const [invalidIndex, focusInvalid] = useState(-1)
  const mark = useRef<HTMLElement>(null)
  const text = sources[position]?.text ?? ''
  const values = drafts?.[position]
  const original = initial?.[position]
  const current = fields[selected]
  const excerpt = original && current ? original[current.key] : ''
  const offset = current ? sourcePosition(text, excerpt, current) : -1
  const invalidSources =
    !sources.length ||
    sources.some((s) => !s.id.trim()) ||
    new Set(sources.map((s) => s.id)).size !== sources.length
  const canExtract = batch ? sources.some((s) => s.text.trim()) : !!text.trim()
  const canCommit = batch ? !!onBatchConfirm : !!onConfirm
  useLayoutEffect(() => {
    if (offset >= 0 && mark.current) {
      const parent = mark.current.parentElement
      if (parent)
        parent.scrollTop +=
          mark.current.getBoundingClientRect().top -
          parent.getBoundingClientRect().top -
          parent.clientHeight / 2
    }
  }, [offset, selected])
  useLayoutEffect(() => {
    if (invalidIndex < 0) return
    document.getElementById(uid + '-value-' + invalidIndex)?.focus()
    focusInvalid(-1)
  }, [invalidIndex, uid])
  function view(index: number) {
    move(index)
    locate(-1)
    fail('')
  }
  function correct(key: string, value: string) {
    if (!drafts || !values) return
    edit(drafts.map((row, i) => (i === position ? { ...row, [key]: value } : row)))
    fail('')
  }
  const [attempt, validate] = useState(false)
  const invalidSchema =
    fields.some((field) => !field.key.trim() || !field.label.trim()) ||
    new Set(fields.map((field) => field.key)).size !== fields.length
  const busy = phase === 'loading' || phase === 'regenerating'
  const missing = fields.filter((field) => field.required && !values?.[field.key]?.trim())
  const filled = values ? fields.filter((field) => values[field.key].trim()).length : 0
  useLayoutEffect(() => () => request.current?.abort(), [])
  function stop() {
    request.current?.abort()
    request.current = null
    update(values ? 'review' : 'ready')
  }
  async function extract() {
    if (request.current || disabled || !canExtract || invalidSchema || invalidSources) return
    const controller = new AbortController()
    request.current = controller
    validate(false)
    fail('')
    locate(-1)
    setFinished(0)
    update(values || phase === 'error' ? 'regenerating' : 'loading')
    try {
      const rows: Values[] = []
      for (const source of sources) {
        const next =
          onExtract && source.text.trim()
            ? await onExtract(source.text, fields, controller.signal)
            : localFields(source.text, fields)
        if (controller.signal.aborted) return
        if (!next || typeof next !== 'object' || Array.isArray(next)) throw new Error()
        // Never forward unknown properties or inherited names from model output.
        const clean = Object.fromEntries(
          fields.map(({ key }) => {
            const value = Object.hasOwn(next, key) ? next[key] : undefined
            return [key, typeof value === 'string' ? value.trim() : '']
          }),
        )
        rows.push(clean)
        setFinished(rows.length)
      }
      edit(rows)
      snapshot(rows)
      move(0)
      update('review')
    } catch {
      if (!controller.signal.aborted) update('error')
    } finally {
      if (request.current === controller) request.current = null
    }
  }
  function confirm() {
    if (!drafts || !canCommit || disabled || phase !== 'review') return
    const rows = drafts.map((row, i) => ({
      id: sources[i].id,
      values: Object.fromEntries(fields.map(({ key }) => [key, row[key].trim()])),
    }))
    for (const [index, row] of rows.entries()) {
      const missingIndex = fields.findIndex((f) => f.required && !row.values[f.key])
      if (missingIndex >= 0 || !Object.values(row.values).some(Boolean)) {
        validate(true)
        view(index)
        focusInvalid(Math.max(missingIndex, 0))
        return
      }
    }
    try {
      const result: unknown = batch ? onBatchConfirm?.(rows) : onConfirm?.(rows[0].values)
      if (result === false) return
      if (typeof result === 'string' && result && batch) return fail(result)
      fail('')
      update('done')
    } catch (error) {
      fail(error instanceof Error && error.message ? error.message : '提交失败，请重试。')
    }
  }
  return (
    <section
      aria-label={label}
      className={['yuani-extraction', className].filter(Boolean).join(' ')}
      style={style}
    >
      <div className="yar-bar">
        <span className="yar-heading">
          <ScanText size={18} aria-hidden />
          {label}
        </span>
        <span className="yar-count">
          {onExtract ? '自定义提取器' : '本地规则'} · {fields.length} 个字段
        </span>
      </div>
      {batch && !invalidSources && (
        <div className="yar-bar">
          <Button
            variant="secondary"
            aria-label="上一条原文"
            disabled={disabled || busy || position === 0}
            onClick={() => view(position - 1)}
          >
            <ChevronLeft size={16} aria-hidden />
          </Button>
          <span className="yar-count" aria-live="polite">
            {position + 1} / {sources.length} · {sources[position].title || sources[position].id}
          </span>
          <Button
            variant="secondary"
            aria-label="下一条原文"
            disabled={disabled || busy || position === sources.length - 1}
            onClick={() => view(position + 1)}
          >
            <ChevronRight size={16} aria-hidden />
          </Button>
        </div>
      )}
      <div
        className="yar-source"
        data-yuani-ai={phase === 'loading' ? 'scan' : phase === 'regenerating' ? 'regenerate' : undefined}
        tabIndex={0}
        role="region"
        aria-label="提取原文"
      >
        {offset >= 0 ? (
          <>
            {text.slice(0, offset)}
            <mark key={selected} ref={mark}>
              {excerpt}
            </mark>
            {text.slice(offset + excerpt.length)}
          </>
        ) : (
          text || '请提供待提取的原文'
        )}
      </div>
      {current && (
        <small className="yar-count" role="status">
          {current.label} · {offset >= 0 ? '已定位提取原文' : '未找到精确匹配，请人工核实。'}
        </small>
      )}
      {invalidSources ? (
        <div role="status" className="yar-error">
          {sources.length ? '请提供非空且唯一的记录标识。' : '暂无可提取记录'}
        </div>
      ) : invalidSchema || !fields.length ? (
        <div role="alert" className="yar-error">
          请配置字段名称和唯一的字段标识。
        </div>
      ) : (
        <>
          <div className="yar-bar">
            <span role="status" className="yar-count" data-done={phase === 'done'}>
              {busy
                ? batch
                  ? '正在提取 ' + finished + ' / ' + sources.length
                  : '正在提取…'
                : phase === 'done'
                  ? batch
                    ? '已确认 ' + sources.length + ' 条记录'
                    : '已确认 ' + filled + ' 个字段'
                  : values
                    ? '已填写 ' + filled + ' / ' + fields.length
                    : '提取后可逐项修改'}
            </span>
            {busy ? (
              <Button variant="secondary" onClick={stop}>
                停止提取
              </Button>
            ) : (
              <Button
                variant={values ? 'secondary' : 'primary'}
                disabled={disabled || !canExtract}
                onClick={extract}
                icon={phase === 'error' ? <RefreshCw size={15} aria-hidden /> : undefined}
              >
                {phase === 'error' ? '重试提取' : values ? '重新提取' : batch ? '批量提取' : '提取字段'}
              </Button>
            )}
          </div>
          {phase === 'error' && (
            <div role="alert" className="yar-error">
              提取失败，请检查数据或重试。
              {values && (
                <Button variant="secondary" onClick={stop}>
                  恢复草稿
                </Button>
              )}
            </div>
          )}
          {values && (
            <div
              className="yar-grid"
              data-yuani-ai={phase === 'done' ? 'accept' : phase === 'review' ? 'link' : undefined}
            >
              {fields.map((field, index) => {
                const error = attempt && missing.includes(field)
                const modified = original?.[field.key] !== values[field.key]
                const certainty = scoreText(sources[position]?.confidence?.[field.key])
                const raw = original?.[field.key] ?? ''
                const id = uid + '-value-' + index
                return (
                  <div className="yar-field" key={field.key}>
                    <label htmlFor={id}>
                      {field.label}
                      {field.required && <span aria-hidden> *</span>}
                    </label>
                    <Input
                      id={id}
                      aria-required={field.required}
                      aria-invalid={error || undefined}
                      aria-describedby={error ? id + '-error' : undefined}
                      value={values[field.key]}
                      disabled={disabled || phase !== 'review'}
                      placeholder="待补充"
                      onChange={(e) => correct(field.key, e.currentTarget.value)}
                    />
                    <div className="yar-hints">
                      <span>
                        {modified
                          ? '人工校正'
                          : certainty && raw
                            ? '置信度 ' + certainty
                            : raw
                              ? '未提供置信度'
                              : '待补录'}
                      </span>
                      {raw && (
                        <button
                          type="button"
                          aria-label={'定位' + field.label + '原文'}
                          disabled={disabled || busy}
                          aria-pressed={selected === index}
                          onClick={() => locate(selected === index ? -1 : index)}
                        >
                          定位原文
                        </button>
                      )}
                      {modified && phase === 'review' && (
                        <button
                          type="button"
                          aria-label={'还原' + field.label}
                          disabled={disabled}
                          onClick={() => correct(field.key, raw)}
                        >
                          还原
                        </button>
                      )}
                    </div>
                    {error && (
                      <span id={id + '-error'} className="yar-error">
                        请填写{field.label}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
          )}
          {phase === 'review' && attempt && (!filled || missing.length > 0) && (
            <div role="alert" className="yar-error">
              {missing.length ? '还有 ' + missing.length + ' 个必填字段待补充' : '请至少填写一个字段'}
            </div>
          )}
          {!!issue && (
            <div role="alert" className="yar-error">
              {issue}
            </div>
          )}
          {phase === 'review' && canCommit && (
            <div className="yar-end">
              <Button disabled={disabled} icon={<Check size={16} aria-hidden />} onClick={confirm}>
                {batch ? '确认 ' + sources.length + ' 条记录' : confirmLabel}
              </Button>
            </div>
          )}
          {phase === 'done' && (
            <div className="yar-end">
              <Button disabled={disabled} variant="secondary" onClick={() => update('review')}>
                继续修改
              </Button>
            </div>
          )}
        </>
      )}
    </section>
  )
}

