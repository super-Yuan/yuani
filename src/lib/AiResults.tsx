import { useLayoutEffect, useMemo, useRef, useState, type CSSProperties } from 'react'
import {
  ArrowRight,
  ArrowUpRight,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Copy,
  Download,
  FileText,
  History,
  Layers,
  PanelsTopLeft,
  RotateCcw,
  SquareArrowOutUpRight,
  Table2,
  Undo2,
  X,
} from 'lucide-react'
import { Button, Checkbox, Input } from './Elements.tsx'
import { MarkdownView } from './MarkdownView.tsx'
import { type Dataset, numberOf } from './tabular.ts'
import {
  aggregateRows,
  designView,
  formatArtifact,
  groupedValues,
  reviewChanges,
  versionFile,
  type ChangeItem,
  type Decision,
  type ViewBlock,
  type ViewEvent,
  type ArtifactVersion,
} from './aiResultModel.ts'
export type { ChangeItem, ViewBlock, ViewEvent, ArtifactVersion } from './aiResultModel.ts'

type Base = { className?: string; style?: CSSProperties; disabled?: boolean; 'aria-label'?: string }
type Outcome = void | string | Promise<void | string>
export type ChangeSetProps = Base & {
  items: readonly ChangeItem[]
  onApply?: (items: ChangeItem[], mode: 'apply' | 'undo') => Outcome
  onReject?: (ids: string[]) => void
  onSelect?: (id: string) => void
}
export type GenerativeViewProps = Base & {
  data: Dataset
  blocks?: readonly ViewBlock[]
  selected?: number
  onSelect?: (index: number) => void
  groupFilter?: Slice | null
  onGroupChange?: (group: Slice | null) => void
  onAction?: (event: ViewEvent) => Outcome
}
export type ArtifactProps = Base & {
  versions: readonly ArtifactVersion[]
  selectedId?: string
  onSelect?: (id: string) => void
  onDownload?: (version: ArtifactVersion) => void
  onRestore?: (version: ArtifactVersion) => Outcome
  streaming?: boolean
}
const size = 5
function cls(s: string, extra?: string) {
  return ['yuani-ai-result', s, extra].filter(Boolean).join(' ')
}
function Pager({
  page,
  pages,
  change,
  label,
  disabled,
}: {
  page: number
  pages: number
  change: (page: number) => void
  label: string
  disabled?: boolean
}) {
  if (pages < 2) return null
  return (
    <div className="yres-pager" role="group" aria-label={label}>
      <button
        type="button"
        aria-label="上一页"
        disabled={disabled || page === 0}
        onClick={() => change(page - 1)}
      >
        <ChevronLeft size={15} />
      </button>
      <span aria-live="polite">
        {page + 1} / {pages}
      </span>
      <button
        type="button"
        aria-label="下一页"
        disabled={disabled || page >= pages - 1}
        onClick={() => change(page + 1)}
      >
        <ChevronRight size={15} />
      </button>
    </div>
  )
}
function Feedback({ issue, note }: { issue: string; note: string }) {
  if (issue)
    return (
      <div className="yres-feedback" key={issue} role="alert">
        <CircleAlert size={15} aria-hidden />
        {issue}
      </div>
    )
  return note ? (
    <div className="yres-feedback" key={note} role="status">
      <Check size={15} aria-hidden />
      {note}
    </div>
  ) : null
}
function errorText(reason: unknown) {
  return reason instanceof Error && reason.message ? reason.message : '操作未完成，请重试。'
}
const states = {
  pending: '待核对',
  conflict: '存在冲突',
  applied: '已采纳',
  rejected: '已拒绝',
  matched: '无需修改',
  invalid: '标识异常',
}
type Pending = { keys: string[]; mode: 'apply' | 'undo' | 'reject' }

export function ChangeSet({
  items,
  onApply,
  onReject,
  onSelect,
  disabled,
  style,
  className,
  'aria-label': label = '变更集',
}: ChangeSetProps) {
  const [decisions, decide] = useState(new Map<string, Decision>())
  const [excluded, exclude] = useState(new Set<string>())
  const [expanded, expand] = useState('')
  const [idx, navigate] = useState(0)
  const [pending, ask] = useState<Pending>()
  const confirmation = useRef<HTMLDivElement>(null)
  const [last, record] = useState<string[]>([])
  const [busy, wait] = useState(false)
  const [issue, fail] = useState('')
  const [note, tell] = useState('')
  const guard = useRef(false)
  const rows = useMemo(() => reviewChanges(items, decisions), [items, decisions])
  const possible = rows.filter((r) => r.state === 'pending')
  const conflict = rows.filter((r) => r.state === 'conflict' || r.state === 'invalid').length
  const selected = possible.filter((r) => !excluded.has(r.key))
  const undoable = new Set(rows.filter((r) => r.state === 'applied').map((r) => r.key))
  const lastReady = last.length > 0 && last.every((k) => undoable.has(k))
  const pages = Math.ceil(rows.length / size)
  const page = Math.max(0, Math.min(pages - 1, idx))
  const locked = busy || disabled
  const disabledList = locked || !!pending
  const set = new Set(pending?.keys)
  const candidates = pending ? rows.filter((r) => set.has(r.key)) : []
  const stale =
    pending &&
    (candidates.length !== set.size ||
      candidates.some((r) => r.state !== (pending.mode === 'undo' ? 'applied' : 'pending')))
  const caption = pending?.mode === 'undo' ? '撤销' : pending?.mode === 'reject' ? '拒绝' : '采纳'
  useLayoutEffect(() => {
    // A first-row decision can leave the confirmation below the visible canvas.
    const panel = confirmation.current
    if (!pending || !panel) return
    panel.querySelector('button')?.focus({ preventScroll: true })
    panel.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [pending])
  function prompt(mode: Pending['mode'], keys: string[]) {
    if (!keys.length || disabledList) return
    tell('')
    fail('')
    ask({ mode, keys })
  }
  async function commit() {
    if (locked || guard.current || !pending || stale) return
    if (pending.mode !== 'reject' && !onApply) return
    guard.current = true
    wait(true)
    fail('')
    try {
      const entries = candidates.map((r) => ({ ...r.item }))
      if (pending.mode === 'reject') onReject?.(entries.map((r) => r.id))
      else {
        const message = await onApply?.(entries, pending.mode)
        if (message) {
          fail(message)
          return
        }
      }
      const next = new Map(decisions)
      for (const key of set) {
        if (pending.mode === 'undo') next.delete(key)
        else next.set(key, pending.mode === 'apply' ? 'applied' : 'rejected')
      }
      if (pending.mode === 'apply') record(pending.keys)
      decide(next)
      ask(undefined)
      tell('已' + caption + ' ' + set.size + ' 项')
    } catch (e) {
      fail(errorText(e))
    } finally {
      guard.current = false
      wait(false)
    }
  }
  return (
    <section className={cls('yuani-change-set', className)} style={style} aria-label={label} aria-busy={busy}>
      <div className="yres-head">
        <span className="yres-logo">
          <Layers size={18} aria-hidden />
        </span>
        <div className="yres-name">
          <strong>{label}</strong>
          <small>
            共 {rows.length} 项 · {possible.length} 项待核对
          </small>
        </div>
        {conflict > 0 && (
          <span className="yres-tag" data-state="conflict">
            <CircleAlert size={13} aria-hidden />
            {conflict} 项异常
          </span>
        )}
        {onApply && lastReady && (
          <button
            className="yres-link"
            type="button"
            disabled={disabledList}
            onClick={() => prompt('undo', last)}
          >
            <Undo2 size={15} />
            撤销上次
          </button>
        )}
      </div>
      {!rows.length ? (
        <div className="yres-empty">没有待审阅的修改</div>
      ) : (
        <>
          <div className="yres-bar">
            {onApply ? (
              <label className="yres-check">
                <Checkbox
                  checked={!!possible.length && possible.length === selected.length}
                  disabled={disabledList || !possible.length}
                  onChange={(e) =>
                    exclude(e.currentTarget.checked ? new Set() : new Set(possible.map((r) => r.key)))
                  }
                />
                全选可采纳项
              </label>
            ) : (
              <small>仅预览</small>
            )}
            <Pager page={page} pages={pages} change={navigate} label="变更分页" disabled={locked} />
          </div>
          <div className="yres-rows">
            {rows.slice(page * size, (page + 1) * size).map(({ key, item, state, current, index }) => {
              const chosen = state === 'pending' && !excluded.has(key)
              const open = expanded === key
              return (
                <div
                  key={state === 'invalid' ? index : key}
                  className="yres-change"
                  data-state={state}
                  data-chosen={!!onApply && chosen}
                  data-yuani-ai={state === 'applied' ? 'accept' : state === 'conflict' ? 'lock' : undefined}
                >
                  <div className="yres-line">
                    {onApply && (
                      <Checkbox
                        aria-label={'选择 ' + item.label + ' ' + item.field}
                        checked={chosen}
                        disabled={disabledList || state !== 'pending'}
                        onChange={(e) => {
                          const next = new Set(excluded)
                          if (e.currentTarget.checked) next.delete(key)
                          else next.add(key)
                          exclude(next)
                        }}
                      />
                    )}
                    <button
                      className="yres-details"
                      type="button"
                      aria-expanded={open}
                      disabled={locked}
                      onClick={() => expand(open ? '' : key)}
                    >
                      <b>{item.label}</b>
                      <small>{item.field}</small>
                      <ChevronDown size={14} aria-hidden />
                    </button>
                    <span className="yres-tag" data-state={state}>
                      {states[state]}
                    </span>
                  </div>
                  <div className="yres-delta">
                    <del>{item.before || '（空）'}</del>
                    <ArrowRight size={15} aria-hidden />
                    <ins>{item.after || '（空）'}</ins>
                  </div>
                  {state === 'conflict' && (
                    <div className="yres-warn">当前值已变为「{current || '空'}」，本项已锁定。</div>
                  )}
                  {state === 'invalid' && <div className="yres-warn">请使用唯一标识并指定字段。</div>}
                  <div className="yres-reveal" data-open={open} aria-hidden={!open}>
                    <div>
                      <p>{item.reason || '未提供变更依据，请先核对原始记录。'}</p>
                    </div>
                  </div>
                  <div className="yres-links">
                    {onSelect && state !== 'invalid' && (
                      <button
                        className="yres-link"
                        type="button"
                        disabled={disabledList}
                        aria-label={'定位 ' + item.label + ' ' + item.field}
                        onClick={() => onSelect(item.id)}
                      >
                        定位记录
                        <ArrowUpRight size={14} aria-hidden />
                      </button>
                    )}
                    {state === 'pending' && (
                      <>
                        {(onReject || onApply) && (
                          <button
                            type="button"
                            className="yres-link"
                            data-quiet=""
                            disabled={disabledList}
                            aria-label={'拒绝 ' + item.label + ' ' + item.field}
                            onClick={() => prompt('reject', [key])}
                          >
                            拒绝
                          </button>
                        )}
                        {onApply && (
                          <button
                            type="button"
                            className="yres-link"
                            disabled={disabledList}
                            aria-label={'采纳 ' + item.label + ' ' + item.field}
                            onClick={() => prompt('apply', [key])}
                          >
                            采纳
                          </button>
                        )}
                      </>
                    )}
                    {state === 'applied' && onApply && (
                      <button
                        type="button"
                        className="yres-link"
                        disabled={disabledList}
                        onClick={() => prompt('undo', [key])}
                      >
                        撤销
                      </button>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          {pending ? (
            <div
              ref={confirmation}
              className="yres-confirm"
              data-yuani-ai="confirm"
              role="group"
              aria-label={'确认' + caption}
            >
              <strong>
                {caption} {pending.keys.length} 项修改？
              </strong>
              {stale ? (
                <span role="alert">原值或建议已更新，请取消并重新核对。</span>
              ) : (
                <small>
                  {candidates
                    .slice(0, 3)
                    .map((r) => r.item.label + ' · ' + r.item.field)
                    .join('、')}
                  {candidates.length > 3 ? ' 等' : ''}
                </small>
              )}
              <div className="yres-end">
                <Button
                  variant="secondary"
                  disabled={locked}
                  onClick={() => {
                    ask(undefined)
                    fail('')
                  }}
                >
                  取消
                </Button>
                <Button loading={busy} disabled={!!locked || !!stale} onClick={commit}>
                  确认{caption}
                </Button>
              </div>
            </div>
          ) : (
            onApply && (
              <div className="yres-end">
                <small>已选 {selected.length} 项</small>
                <Button
                  variant="secondary"
                  disabled={!!locked || !selected.length}
                  onClick={() =>
                    prompt(
                      'reject',
                      selected.map((r) => r.key),
                    )
                  }
                >
                  拒绝所选
                </Button>
                <Button
                  disabled={!!locked || !selected.length}
                  onClick={() =>
                    prompt(
                      'apply',
                      selected.map((r) => r.key),
                    )
                  }
                >
                  采纳所选
                </Button>
              </div>
            )
          )}
        </>
      )}
      <Feedback issue={issue} note={note} />
    </section>
  )
}

const formatter = new Intl.NumberFormat('zh-CN', { maximumFractionDigits: 4 })
type ParsedBlock = ReturnType<typeof designView>[number]
type Slice = { field: string; key: string }
function GeneratedChart({
  data,
  block,
  filter,
  choose,
  disabled,
}: {
  data: Dataset
  block: ParsedBlock
  filter?: Slice
  choose: (filter?: Slice, index?: number) => void
  disabled?: boolean
}) {
  const [idx, navigate] = useState(0)
  const groups = useMemo(
    () => groupedValues(data, block.field!, block.metric),
    [data, block.field, block.metric],
  )
  const limit = groups.reduce((max, g) => Math.max(max, Math.abs(g.total)), 0)
  const pages = Math.ceil(groups.length / size)
  const page = Math.max(0, Math.min(idx, pages - 1))
  return (
    <div className="yres-bars">
      <div className="yres-bar">
        <strong>{block.title}</strong>
        <small>
          {block.field} · {block.metric || '记录数'}
        </small>
      </div>
      {groups.slice(page * size, (page + 1) * size).map(({ key, total, first, count }) => {
        const selected = filter?.field === block.field && filter?.key === key
        return (
          <button
            className="yres-column"
            type="button"
            key={key}
            disabled={disabled}
            aria-pressed={selected}
            onClick={() => choose(selected ? undefined : { field: block.field!, key }, first)}
          >
            <span>
              {key || '（空）'}
              <small>{count} 条</small>
            </span>
            <span className="yres-track">
              <span
                data-negative={total < 0}
                style={{ transform: 'scaleX(' + (limit ? Math.abs(total) / limit : 0) + ')' }}
              />
            </span>
            <b>{formatter.format(total)}</b>
          </button>
        )
      })}
      <Pager page={page} pages={pages} label={block.title + '分页'} disabled={disabled} change={navigate} />
    </div>
  )
}
function GeneratedForm({
  data,
  block,
  index,
  save,
  disabled,
}: {
  data: Dataset
  block: ParsedBlock
  index: number
  save: (e: ViewEvent) => void
  disabled?: boolean
}) {
  const source: Record<string, string> = Object.fromEntries(
    block.columns.map((name) => [name, data.rows[index][data.columns.indexOf(name)] ?? '']),
  )
  const [draft, setDraft] = useState(source)
  const dirty = block.columns.some((name) => draft[name] !== source[name])
  const invalid = block.columns.filter(
    (name) => data.numericColumns.includes(name) && numberOf(draft[name]) === null,
  )
  return (
    <div className="yres-editor">
      <div className="yres-bar">
        <strong>{block.title}</strong>
        <small>原表第 {index + 1} 条</small>
      </div>
      <div className="yres-fields">
        {block.columns.map((name) => (
          <label key={name}>
            <span>{name}</span>
            <Input
              value={draft[name]}
              disabled={disabled}
              aria-invalid={invalid.includes(name)}
              onChange={(e) => setDraft({ ...draft, [name]: e.currentTarget.value })}
            />
            {invalid.includes(name) && <small role="alert">请输入有效数值</small>}
          </label>
        ))}
      </div>
      <div className="yres-end">
        <Button disabled={disabled || !dirty} variant="secondary" onClick={() => setDraft(source)}>
          重置
        </Button>
        <Button
          disabled={disabled || !dirty || !!invalid.length}
          onClick={() => save({ id: block.id, index, values: { ...draft } })}
        >
          保存修改
        </Button>
      </div>
    </div>
  )
}
export function GenerativeView({
  data,
  blocks,
  selected,
  onSelect,
  groupFilter,
  onGroupChange,
  onAction,
  disabled,
  style,
  className,
  'aria-label': label = '生成式视图',
}: GenerativeViewProps) {
  const [current, point] = useState(0)
  const [localFilter, narrow] = useState<Slice>()
  const filter = groupFilter === undefined ? localFilter : (groupFilter ?? undefined)
  const [idx, navigate] = useState(0)
  const [issue, fail] = useState('')
  const [note, tell] = useState('')
  const [busy, wait] = useState(false)
  const guard = useRef(false)
  const view = useMemo(() => {
    try {
      return { blocks: designView(data, blocks), issue: '' }
    } catch (e) {
      return { blocks: [], issue: errorText(e) }
    }
  }, [blocks, data])
  const field =
    filter && view.blocks.some((b) => b.type === 'chart' && b.field === filter.field)
      ? data.columns.indexOf(filter.field)
      : -1
  const indexes = useMemo(
    () => data.rows.map((_, i) => i).filter((i) => field < 0 || data.rows[i][field] === filter?.key),
    [data, field, filter],
  )
  const active = selected ?? current
  const position = indexes.indexOf(active)
  const index = position >= 0 ? active : indexes[0]
  const selectedPage = Math.max(0, Math.floor(position / size))
  // A linked record can be selected by another control while this view is
  // filtered or paged. Never clear a filter controlled by the host.
  useLayoutEffect(() => {
    if (groupFilter === undefined && localFilter && selected !== undefined && position < 0) {
      narrow(undefined)
    }
  }, [groupFilter, localFilter, selected, position])
  useLayoutEffect(() => {
    navigate(selectedPage)
  }, [active, selectedPage, filter?.field, filter?.key])
  const locked = disabled || busy
  const pages = Math.ceil(indexes.length / size)
  const page = Math.max(0, Math.min(idx, pages - 1))
  function pick(i: number) {
    point(i)
    tell('')
    fail('')
    onSelect?.(i)
  }
  function choose(slice?: Slice, i?: number) {
    if (groupFilter === undefined) narrow(slice)
    navigate(0)
    if (onGroupChange) {
      tell('')
      fail('')
      onGroupChange(slice ?? null)
    } else if (i !== undefined) pick(i)
  }
  async function submit(e: ViewEvent) {
    if (locked || !onAction || guard.current) return
    guard.current = true
    wait(true)
    tell('')
    fail('')
    try {
      const message = await onAction(e)
      if (message) fail(message)
      else tell('已提交第 ' + (e.index + 1) + ' 条记录')
    } catch (err) {
      fail(errorText(err))
    } finally {
      guard.current = false
      wait(false)
    }
  }
  return (
    <section
      className={cls('yuani-generative-view', className)}
      style={style}
      aria-label={label}
      aria-busy={busy}
    >
      <div className="yres-head">
        <span className="yres-logo">
          <PanelsTopLeft size={18} aria-hidden />
        </span>
        <div className="yres-name">
          <strong>{label}</strong>
          <small aria-live="polite">
            {indexes.length} / {data.rows.length} 条记录
          </small>
        </div>
        {filter && field >= 0 && (
          <button
            type="button"
            className="yres-filter"
            disabled={locked}
            onClick={() => choose()}
            aria-label="清除分组筛选"
          >
            {filter.field} · {filter.key || '（空）'} <X size={14} />
          </button>
        )}
      </div>
      {view.issue ? (
        <Feedback issue={view.issue} note="" />
      ) : !view.blocks.length || !data.rows.length ? (
        <div className="yres-empty">{!view.blocks.length ? '请添加视图区块' : '暂无记录'}</div>
      ) : (
        <div className="yres-board">
          {view.blocks.map((block) => {
            if (block.type === 'metric') {
              const value = formatter.format(aggregateRows(data, indexes, block.metric))
              return (
                <div key={block.id} className="yres-metric">
                  <small>{block.title}</small>
                  <strong key={value}>{value}</strong>
                </div>
              )
            }
            if (block.type === 'chart')
              return (
                <GeneratedChart
                  key={block.id}
                  data={data}
                  block={block}
                  choose={choose}
                  filter={filter}
                  disabled={locked}
                />
              )
            if (block.type === 'table')
              return (
                <div key={block.id} className="yres-table">
                  <div className="yres-bar">
                    <strong>
                      <Table2 size={15} aria-hidden />
                      {block.title}
                    </strong>
                    <Pager
                      page={page}
                      pages={pages}
                      label={block.title + '分页'}
                      disabled={locked}
                      change={navigate}
                    />
                  </div>
                  {!indexes.length ? (
                    <div className="yres-empty">此分组暂无记录，请清除筛选。</div>
                  ) : (
                    <div className="yres-scroll" role="region" tabIndex={0} aria-label={block.title}>
                      <table>
                        <thead>
                          <tr>
                            <th scope="col">记录</th>
                            {block.columns.map((name) => (
                              <th scope="col" key={name}>
                                {name}
                              </th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {indexes.slice(page * size, (page + 1) * size).map((i) => (
                            <tr key={i} data-current={index === i}>
                              <td>
                                <button
                                  type="button"
                                  disabled={locked}
                                  aria-pressed={index === i}
                                  aria-label={'选择第 ' + (i + 1) + ' 条'}
                                  onClick={() => pick(i)}
                                >
                                  {index === i ? <Check size={14} /> : <ChevronRight size={14} />}
                                  {i + 1}
                                </button>
                              </td>
                              {block.columns.map((name) => (
                                <td key={name}>{data.rows[i][data.columns.indexOf(name)] || '—'}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )
            if (index === undefined) return null
            if (block.type === 'form')
              return (
                <GeneratedForm
                  key={JSON.stringify([block.id, index, block.columns, data.rows[index]])}
                  data={data}
                  block={block}
                  index={index}
                  disabled={locked || !onAction}
                  save={submit}
                />
              )
            return (
              <div key={block.id} className="yres-action">
                <small>原表第 {index + 1} 条</small>
                <Button
                  icon={<SquareArrowOutUpRight size={15} />}
                  disabled={locked || !onAction}
                  onClick={() =>
                    submit({
                      id: block.id,
                      index,
                      values: Object.fromEntries(
                        block.columns.map((name) => [name, data.rows[index][data.columns.indexOf(name)]]),
                      ),
                    })
                  }
                >
                  {block.title}
                </Button>
              </div>
            )
          })}
        </div>
      )}
      <Feedback issue={issue} note={note} />
    </section>
  )
}

export function Artifact({
  versions,
  selectedId,
  onSelect,
  onDownload,
  onRestore,
  streaming,
  disabled,
  className,
  style,
  'aria-label': label = '生成物面板',
}: ArtifactProps) {
  const [local, point] = useState<string>()
  const [source, raw] = useState(false)
  const [confirm, request] = useState<ArtifactVersion>()
  const [issue, fail] = useState('')
  const [note, tell] = useState('')
  const [busy, wait] = useState(false)
  const guard = useRef(false)
  const current = versions.find((v) => v.id === (selectedId ?? local)) ?? versions.at(-1)
  const item = useMemo(() => current && formatArtifact(current), [current])
  const locked = disabled || busy
  const invalid =
    versions.some((v) => !v.id.trim()) || new Set(versions.map((v) => v.id)).size !== versions.length
  const draft = streaming && current === versions.at(-1)
  const stale =
    confirm &&
    (confirm.id !== current?.id || confirm.content !== current.content || confirm.format !== current.format)
  function select(id: string) {
    tell('')
    fail('')
    request(undefined)
    point(id)
    onSelect?.(id)
  }
  async function act(type: 'restore' | 'copy' | 'download') {
    if (!current || locked || guard.current) return
    guard.current = true
    wait(true)
    fail('')
    tell('')
    try {
      if (type === 'copy') {
        if (!navigator.clipboard) throw Error('当前环境不支持剪贴板，请在原文中手动复制。')
        await navigator.clipboard.writeText(current.content)
        tell('已复制原文')
      } else if (type === 'restore') {
        if (stale || !confirm || streaming || !onRestore || item?.invalid) return
        const message = await onRestore({ ...current })
        if (message) {
          fail(message)
          return
        }
        request(undefined)
        tell('已恢复「' + current.title + '」')
      } else {
        const anchor = document.createElement('a')
        anchor.download = versionFile(current)
        anchor.href = URL.createObjectURL(new Blob([current.content], { type: 'text/plain;charset=utf-8' }))
        try {
          anchor.click()
        } finally {
          setTimeout(() => URL.revokeObjectURL(anchor.href), 1500)
        }
        tell('已发起下载 · ' + anchor.download)
        onDownload?.({ ...current })
      }
    } catch (e) {
      fail(errorText(e))
    } finally {
      guard.current = false
      wait(false)
    }
  }
  return (
    <section
      className={cls('yuani-artifact', className)}
      style={style}
      aria-label={label}
      aria-busy={busy || draft}
    >
      <div className="yres-head">
        <span className="yres-logo">
          <FileText size={18} aria-hidden />
        </span>
        <div className="yres-name">
          <strong>{label}</strong>
          <small>{versions.length} 个版本</small>
        </div>
        {streaming && (
          <span className="yres-tag" data-state="stream" role="status">
            正在生成
          </span>
        )}
      </div>
      {invalid ? (
        <Feedback issue="版本标识不能为空或重复。" note="" />
      ) : !current || !item ? (
        <div className="yres-empty">暂无生成物</div>
      ) : (
        <>
          {versions.length > 1 && (
            <div className="yres-versions" role="group" aria-label="版本记录">
              <History size={15} aria-hidden />
              {versions.map((v, i) => (
                <button
                  type="button"
                  key={v.id}
                  title={v.title}
                  aria-pressed={v.id === current.id}
                  disabled={locked}
                  onClick={() => select(v.id)}
                >
                  v{i + 1}
                </button>
              ))}
            </div>
          )}
          <div className="yres-file">
            <div className="yres-bar">
              <div className="yres-name">
                <strong>{current.title}</strong>
                <small>
                  {(current.format || 'text').toUpperCase()} · {current.content.length} 字符
                  {current.note ? ' · ' + current.note : ''}
                </small>
              </div>
              {['markdown', 'json'].includes(current.format || '') && (
                <div className="yres-switch" role="group" aria-label="内容模式">
                  <button type="button" disabled={locked} aria-pressed={!source} onClick={() => raw(false)}>
                    预览
                  </button>
                  <button type="button" disabled={locked} aria-pressed={source} onClick={() => raw(true)}>
                    原文
                  </button>
                </div>
              )}
            </div>
            {item.invalid && !draft && (
              <Feedback issue="JSON 格式有误，已展示原文，修正后可以恢复此版本。" note="" />
            )}
            <div
              className="yres-body"
              key={current.id + (source ? 'raw' : 'view')}
              role="region"
              aria-label={current.title}
              tabIndex={0}
              data-streaming={draft}
            >
              {!current.content ? (
                <small>{draft ? '等待内容…' : '暂无内容'}</small>
              ) : !source && current.format === 'markdown' ? (
                <MarkdownView text={current.content} />
              ) : (
                <pre>{source ? current.content : item.preview}</pre>
              )}
            </div>
          </div>
          {confirm ? (
            <div className="yres-confirm" data-yuani-ai="confirm">
              <strong>恢复「{confirm.title}」？</strong>
              {stale ? (
                <span role="alert">内容已更新，请取消并重新核对。</span>
              ) : (
                <small>确认后将把选中的版本交给业务页面处理。</small>
              )}
              <div className="yres-end">
                <Button
                  variant="secondary"
                  disabled={locked}
                  onClick={() => {
                    request(undefined)
                    fail('')
                  }}
                >
                  取消
                </Button>
                <Button
                  loading={busy}
                  disabled={locked || !!stale || streaming || item.invalid}
                  onClick={() => act('restore')}
                >
                  确认恢复
                </Button>
              </div>
            </div>
          ) : (
            <div className="yres-end">
              {onRestore && (
                <button
                  type="button"
                  className="yres-link"
                  disabled={locked || streaming || item.invalid}
                  onClick={() => {
                    request({ ...current })
                    tell('')
                    fail('')
                  }}
                >
                  <RotateCcw size={15} />
                  恢复此版
                </button>
              )}
              <Button
                variant="secondary"
                disabled={locked || draft || !current.content}
                icon={<Copy size={15} />}
                onClick={() => act('copy')}
              >
                复制
              </Button>
              <Button
                disabled={locked || draft || !current.content}
                icon={<Download size={15} />}
                onClick={() => act('download')}
              >
                下载
              </Button>
            </div>
          )}
          <Feedback issue={issue} note={note} />
        </>
      )}
    </section>
  )
}
