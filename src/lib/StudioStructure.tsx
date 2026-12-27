import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import {
  ArrowDown,
  ArrowUp,
  ChartColumn,
  Check,
  ChevronRight,
  Columns2,
  Copy,
  FileText,
  Files,
  FolderTree,
  GripVertical,
  LayoutGrid,
  ListFilter,
  PanelTop,
  PanelsTopLeft,
  PencilLine,
  Plus,
  Search,
  Settings2,
  Sparkles,
  SquareDashed,
  Table2,
  Trash2,
  X,
} from 'lucide-react'
import { Checkbox, Input, Select } from './Elements.tsx'
import { Segmented } from './Segmented.tsx'
import { Switch } from './Choice.tsx'
import {
  actionsFor,
  bindingLimit,
  boundTypes,
  controlLabel,
  isNumericTarget,
  isPrivate,
  schedulingField,
  type PageBinding,
} from './bindings.ts'
import { aliasMode, families, implementation, primaryId } from './controlFamilies.ts'
import { withPageMotion, type PagePlan } from './pagePlan.ts'
import { PageMotionPicker } from './PageMotionPicker.tsx'
import { tableOptions, cleanBindingLinks } from './recordTools.ts'
import {
  composeWorkspace,
  isWorkspaceKind,
  moveRegion,
  parseWorkspace,
  regionFor,
  workspaceKinds,
  workspaceLabels,
  workspaceRegionLabel,
  workspaceRegions,
  type RegionName,
  type WorkspacePlan,
} from './workspacePlan.ts'

type StructureProps = {
  plan: PagePlan
  selectedId?: string
  onSelect?: (id: string) => void
  onChange?: (plan: PagePlan) => void
  disabled?: boolean
}
export type ComponentTreeProps = StructureProps
export type LayoutEditorProps = StructureProps
export type PropertyPanelProps = StructureProps
export type PageNavigatorProps = {
  items: { id: string; title: string }[]
  activeId?: string
  onSelect?: (id: string) => void
  onAdd?: () => void
  onRename?: (id: string, title: string) => void
  onRemove?: (id: string) => void
  onMove?: (id: string, toIndex: number) => void
  disabled?: boolean
}

type Slot = RegionName | 'below' | 'grid'
type Section = { key: Slot; title: string; ids: string[] }

function sections(plan: PagePlan): Section[] {
  const ws = plan.workspace
  if (!ws)
    return [
      { key: 'grid', title: '组件网格', ids: plan.bindings.map((b) => b.id) },
      { key: 'below', title: '数据区', ids: ['table'] },
    ]
  const result: Section[] = workspaceRegions(ws.component).map((key) => ({
    key,
    title: workspaceRegionLabel(ws.component, key),
    ids: ws.regions[key] ?? [],
  }))
  if (workspaceRegions(ws.component).includes('navigation'))
    result.push({ key: 'below', title: '布局下方', ids: regionFor(ws, 'table') ? [] : ['table'] })
  return result
}

function nodeName(binding?: PageBinding) {
  return binding ? binding.label || controlLabel(binding.component, binding.mode) : '主表'
}

function glyph(binding?: PageBinding) {
  const type = binding && boundTypes.get(binding.component)
  const Icon = !binding
    ? Table2
    : type?.ai
      ? Sparkles
      : type?.family === 'chart'
        ? ChartColumn
        : type?.family === 'field'
          ? ListFilter
          : PanelTop
  return <Icon size={16} aria-hidden />
}

function useStructure(props: StructureProps, fallback = 'page') {
  const { plan, disabled, onChange, onSelect, selectedId } = props
  const [local, select] = useState<string>()
  const byId = new Map(plan.bindings.map((b) => [b.id, b]))
  const id = selectedId ?? local ?? fallback
  const current = id === 'page' || id === 'table' || byId.has(id) ? id : fallback
  const readOnly = !!disabled || !onChange
  function choose(next: string) {
    if (disabled) return
    select(next)
    onSelect?.(next)
  }
  function commit(next: PagePlan, focus?: string) {
    if (readOnly) return
    onChange?.(next)
    if (focus) choose(focus)
  }
  function replace(value: PageBinding) {
    commit({ ...plan, bindings: plan.bindings.map((b) => (b.id === value.id ? value : b)) })
  }
  return { current, active: byId.get(current), byId, readOnly, choose, commit, replace }
}

function Heading({ icon, title, children }: { icon: ReactNode; title: string; children?: ReactNode }) {
  return (
    <div className="yss-heading">
      <span className="yss-mark">{icon}</span>
      <strong>{title}</strong>
      {children}
    </div>
  )
}

function Actions({ up, down, name }: { up?: () => void; down?: () => void; name: string }) {
  return (
    <div className="yss-actions">
      <button
        type="button"
        className="yss-icon"
        aria-label={'上移' + name}
        title="上移"
        disabled={!up}
        onClick={up}
      >
        <ArrowUp size={15} aria-hidden />
      </button>
      <button
        type="button"
        className="yss-icon"
        aria-label={'下移' + name}
        title="下移"
        disabled={!down}
        onClick={down}
      >
        <ArrowDown size={15} aria-hidden />
      </button>
    </div>
  )
}

function ConfirmRemoval({
  message,
  cancel,
  remove,
  disabled,
}: {
  message: string
  cancel: () => void
  remove: () => void
  disabled?: boolean
}) {
  const back = useRef<HTMLButtonElement>(null)
  useLayoutEffect(() => {
    back.current?.focus({ preventScroll: true })
  }, [])
  return (
    <div
      className="yss-confirm"
      role="group"
      aria-label="确认移除"
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          e.preventDefault()
          e.stopPropagation()
          cancel()
        }
      }}
    >
      <span>{message}</span>
      <div className="yss-actions">
        <button type="button" className="yss-pill" ref={back} onClick={cancel}>
          取消
        </button>
        <button type="button" className="yss-pill yss-danger" disabled={disabled} onClick={remove}>
          确认移除
        </button>
      </div>
    </div>
  )
}

function arrowFocus(e: KeyboardEvent<HTMLElement>) {
  if (e.altKey || e.ctrlKey || e.metaKey || !(e.target instanceof HTMLButtonElement)) return
  const buttons = Array.from(
    e.currentTarget.querySelectorAll<HTMLButtonElement>('[data-yss-item]:not(:disabled)'),
  )
  const i = buttons.indexOf(e.target)
  if (i < 0) return
  const next =
    e.key === 'ArrowDown'
      ? Math.min(i + 1, buttons.length - 1)
      : e.key === 'ArrowUp'
        ? Math.max(0, i - 1)
        : e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? buttons.length - 1
            : -1
  if (next < 0) return
  e.preventDefault()
  buttons[next]?.focus()
}

// Clone the binding's own serializable state, never the host's reactive plan.
// Reuse the placement next to the source, including for workspace-only panels.
function copyNode(plan: PagePlan, source: PageBinding) {
  let serial = 1
  while (plan.bindings.some((b) => b.id === 'b' + serial)) serial++
  const copy: PageBinding = JSON.parse(JSON.stringify(source))
  copy.id = 'b' + serial
  copy.label =
    nodeName(source)
      .slice(0, 37)
      .replace(/[\uD800-\uDBFF]$/, '')
      .trimEnd() + ' 副本'
  const bindings = plan.bindings.slice()
  bindings.splice(bindings.indexOf(source) + 1, 0, copy)
  const next = { ...plan, bindings }
  if (plan.workspace) {
    const workspace = parseWorkspace(plan.workspace, plan.bindings)
    const region = regionFor(workspace, source.id)
    if (region) {
      const ids = workspace.regions[region]!
      ids.splice(ids.indexOf(source.id) + 1, 0, copy.id)
    }
    next.workspace = workspace
  }
  return { next, id: copy.id }
}

export function ComponentTree(props: ComponentTreeProps) {
  const { plan, disabled } = props
  const { active, current, byId, readOnly, choose, commit } = useStructure(props)
  const [query, search] = useState('')
  const [closed, collapse] = useState<Slot[]>([])
  const [pending, ask] = useState('')
  const root = useRef<HTMLElement>(null)
  useLayoutEffect(() => ask(''), [current])
  const term = query.normalize('NFKC').trim().toLowerCase()
  const visible = sections(plan)
    .map((s) => ({
      ...s,
      ids: s.ids.filter((id) => {
        const b = byId.get(id)
        return (
          !term ||
          [
            s.title,
            id,
            nodeName(b),
            b?.component,
            b && controlLabel(b.component, b.mode),
            b?.field,
            b?.value,
            b?.group,
            b?.extra,
          ]
            .join(' ')
            .normalize('NFKC')
            .toLowerCase()
            .includes(term)
        )
      }),
    }))
    .filter((s) => s.ids.length)
  const limit = plan.bindings.length >= bindingLimit
  const related = plan.bindings.filter(
    (b) => b.target === current || b.chain?.some((step) => step.target === current),
  ).length
  function select(id: string) {
    ask('')
    choose(id)
  }
  function focusActive() {
    const node = root.current
    requestAnimationFrame(() =>
      node?.querySelector<HTMLButtonElement>('[data-yss-item][aria-pressed=true]')?.focus(),
    )
  }
  function copy() {
    if (!active || readOnly || limit) return
    const { next, id } = copyNode(plan, active)
    const slot = next.workspace && regionFor(next.workspace, id)
    collapse(closed.filter((s) => s !== (slot ?? 'grid')))
    search('')
    commit(next, id)
    focusActive()
  }
  function remove() {
    if (!active || pending !== active.id || readOnly) return
    const bindings = plan.bindings.filter((b) => b.id !== current).map((b) => cleanBindingLinks(b, current))
    const next = { ...plan, bindings }
    if (plan.workspace) next.workspace = parseWorkspace(plan.workspace, bindings, true)
    if (plan.examples.length)
      next.examples = plan.examples.filter((p) => p.split('/')[0] !== primaryId(active.component))
    ask('')
    commit(next, 'page')
    focusActive()
  }
  return (
    <section className="yss yuani-component-tree" ref={root} aria-label="组件树">
      <Heading icon={<FolderTree size={17} aria-hidden />} title="组件树">
        <span className="yss-count">
          {plan.bindings.length} / {bindingLimit}
        </span>
      </Heading>
      <div className="yss-find">
        <Search aria-hidden size={15} />
        <Input
          aria-label="搜索组件"
          placeholder="搜索组件、编号或字段"
          disabled={disabled}
          value={query}
          onChange={(e) => {
            ask('')
            search(e.currentTarget.value)
          }}
          onKeyDown={(e) => {
            if (e.key === 'Escape' && query) {
              e.stopPropagation()
              search('')
            }
          }}
        />
        {query && (
          <button
            className="yss-icon"
            type="button"
            aria-label="清空搜索"
            disabled={disabled}
            onClick={() => search('')}
          >
            <X size={14} aria-hidden />
          </button>
        )}
      </div>
      <div className="yss-tree" onKeyDown={arrowFocus}>
        <button
          type="button"
          data-yss-item=""
          data-node-id="page"
          className="yss-node yss-page"
          aria-pressed={current === 'page'}
          disabled={disabled}
          onClick={() => select('page')}
        >
          <FileText size={16} aria-hidden />
          <strong>{plan.title}</strong>
        </button>
        {visible.map((s) => {
          const opened = !!term || !closed.includes(s.key)
          return (
            <div className="yss-branch" key={s.key} data-slot={s.key}>
              <button
                type="button"
                data-yss-item=""
                className="yss-branch-name"
                aria-expanded={opened}
                disabled={disabled || !!term}
                onClick={() => collapse(opened ? [...closed, s.key] : closed.filter((k) => k !== s.key))}
              >
                <ChevronRight size={14} aria-hidden />
                <span>{s.title}</span>
                <small>{s.ids.length}</small>
              </button>
              {opened && (
                <div className="yss-children">
                  {s.ids.map((id) => {
                    const b = byId.get(id)
                    return (
                      <button
                        type="button"
                        key={id}
                        data-yss-item=""
                        className="yss-node"
                        data-node-id={id}
                        aria-pressed={current === id}
                        disabled={disabled}
                        onClick={() => select(id)}
                      >
                        {glyph(b)}
                        <span className="yss-info">
                          <span>{nodeName(b)}</span>
                          <small>{b ? b.field : plan.columns.length + ' 个展示列'}</small>
                        </span>
                        <small className="yss-code">{id}</small>
                      </button>
                    )
                  })}
                </div>
              )}
            </div>
          )
        })}
        {!visible.length && (
          <span className="yss-empty" role="status">
            没有匹配的组件
          </span>
        )}
      </div>
      {active &&
        visible.some((s) => s.ids.includes(current) && (term || !closed.includes(s.key))) &&
        (pending === active.id ? (
          <ConfirmRemoval
            disabled={readOnly}
            message={
              '移除「' +
              nodeName(active) +
              '」？' +
              (related ? '关联的 ' + related + ' 个事件将改为联动全页。' : '')
            }
            cancel={() => {
              ask('')
              focusActive()
            }}
            remove={remove}
          />
        ) : (
          <div className="yss-foot">
            <span className="yss-clip">{current}</span>
            <button
              type="button"
              className="yss-pill"
              disabled={readOnly || limit}
              onClick={copy}
              aria-label="复制组件"
            >
              <Copy size={14} aria-hidden />
              {limit ? '已达上限' : '复制'}
            </button>
            <button
              type="button"
              className="yss-pill yss-danger"
              disabled={readOnly}
              onClick={() => ask(current)}
              aria-label="移除组件"
            >
              <Trash2 size={14} aria-hidden />
              移除
            </button>
          </div>
        ))}
    </section>
  )
}

function SpanControl({
  value,
  disabled,
  change,
}: {
  value: 6 | 12
  disabled?: boolean
  change: (span: 6 | 12) => void
}) {
  return (
    <div className="yss-field">
      <span>组件宽度</span>
      <Segmented
        block
        aria-label="组件宽度"
        disabled={disabled}
        value={String(value)}
        options={[
          { value: '6', label: '半宽', icon: <Columns2 size={14} aria-hidden /> },
          { value: '12', label: '全宽', icon: <PanelTop size={14} aria-hidden /> },
        ]}
        onChange={(v) => change(v === '6' ? 6 : 12)}
      />
    </div>
  )
}
function admits(id: string, slot: Slot) {
  return id === 'table' ? slot !== 'header' && slot !== 'footer' && slot !== 'grid' : slot !== 'below'
}

function moved<T>(items: T[], item: T, index: number) {
  const next = items.filter((v) => v !== item)
  next.splice(index, 0, item)
  return next
}

export function LayoutEditor(props: LayoutEditorProps) {
  const { plan, disabled } = props
  const { current, active, byId, readOnly, choose, commit, replace } = useStructure(
    props,
    plan.bindings[0]?.id ?? 'table',
  )
  const all = sections(plan)
  const place = all.find((s) => s.ids.includes(current))
  const layout = plan.workspace
  const grip = useRef('')
  const [drag, dragging] = useState('')
  const [over, hover] = useState('')
  const [report, announce] = useState('')
  function clear() {
    grip.current = ''
    dragging('')
    hover('')
  }
  function applyLayout(value: string) {
    const next = { ...plan }
    if (isWorkspaceKind(value)) next.workspace = composeWorkspace(value, plan.bindings)
    else delete next.workspace
    commit(next)
    announce('')
  }
  function move(id: string, dest: Section, position = dest.ids.length) {
    if (readOnly || !admits(id, dest.key) || (id !== 'table' && !byId.has(id))) return
    const index = Math.min(position, dest.ids.length - (dest.ids.includes(id) ? 1 : 0))
    if (index < 0 || dest.ids[index] === id) return
    const next = { ...plan }
    if (layout) {
      if (dest.key === 'grid') return
      const ws = parseWorkspace(layout, plan.bindings)
      moveRegion(ws, id, dest.key)
      if (dest.key !== 'below') ws.regions[dest.key] = moved(dest.ids, id, index)
      next.workspace = ws
    } else {
      if (dest.key !== 'grid') return
      next.bindings = moved(plan.bindings, byId.get(id)!, index)
    }
    commit(next, id)
    announce(nodeName(byId.get(id)) + '已移至' + dest.title + '第 ' + (index + 1) + ' 位')
  }
  function drop(dest: Section, index?: number) {
    const id = grip.current
    clear()
    if (id) move(id, dest, index)
  }
  return (
    <section className="yss yuani-layout-editor" aria-label="布局编辑器">
      <Heading icon={<PanelsTopLeft size={17} aria-hidden />} title="布局编辑器">
        <span className="yss-count">{all.filter((s) => s.ids.length).length} 个区域</span>
      </Heading>
      <Select
        aria-label="页面布局"
        leading={<LayoutGrid size={15} aria-hidden />}
        value={layout?.component ?? 'grid'}
        disabled={readOnly}
        onChange={(e) => applyLayout(e.currentTarget.value)}
      >
        <option value="grid">普通网格</option>
        {workspaceKinds.map((kind) => (
          <option key={kind} value={kind}>
            {workspaceLabels[kind]}
          </option>
        ))}
      </Select>
      {layout?.component === 'Copilot' && (
        <Select
          aria-label="助手模式"
          value={layout.mode ?? 'push'}
          disabled={readOnly}
          onChange={(e) =>
            commit({
              ...plan,
              workspace: { ...layout, mode: e.currentTarget.value as WorkspacePlan['mode'] },
            })
          }
        >
          <option value="push">推挤</option>
          <option value="overlay">覆盖</option>
          <option value="floating">浮动</option>
          <option value="embedded">嵌入</option>
        </Select>
      )}
      <div className="yss-map" data-structure={layout?.component ?? 'grid'} onKeyDown={arrowFocus}>
        {all.map((s) => {
          const accepts = !!drag && admits(drag, s.key)
          if (s.key === 'below' && !s.ids.length && !accepts) return null
          return (
            <div
              key={s.key}
              className="yss-lane"
              data-slot={s.key}
              data-ready={accepts ? 'yes' : undefined}
              data-over={s.key === over ? 'yes' : undefined}
              onDragOver={(e) => {
                if (!grip.current || !admits(grip.current, s.key)) return
                e.preventDefault()
                e.dataTransfer.dropEffect = 'move'
                hover(s.key)
              }}
              onDrop={(e) => {
                e.preventDefault()
                drop(s)
              }}
            >
              <div className="yss-lane-head">
                <span>{s.title}</span>
                <small>{s.ids.length}</small>
              </div>
              <div className="yss-tile-list">
                {s.ids.map((id, index) => {
                  const b = byId.get(id)
                  const name = nodeName(b)
                  const movable = !readOnly && (!!layout || !!b)
                  const up = movable && index > 0 ? () => move(id, s, index - 1) : undefined
                  const down = movable && index < s.ids.length - 1 ? () => move(id, s, index + 1) : undefined
                  return (
                    <div
                      key={id}
                      className="yss-tile"
                      data-node-id={id}
                      data-span={b?.span ?? 12}
                      data-active={id === current ? 'yes' : undefined}
                      data-dragging={drag === id ? 'yes' : undefined}
                      data-over={over === s.key + '/' + id ? 'yes' : undefined}
                      onDragOver={(e) => {
                        if (!grip.current || !admits(grip.current, s.key)) return
                        e.preventDefault()
                        e.stopPropagation()
                        e.dataTransfer.dropEffect = 'move'
                        hover(s.key + '/' + id)
                      }}
                      onDrop={(e) => {
                        e.preventDefault()
                        e.stopPropagation()
                        drop(s, index)
                      }}
                    >
                      <button
                        type="button"
                        data-yss-item=""
                        className="yss-tile-name"
                        disabled={disabled}
                        aria-pressed={id === current}
                        onClick={() => choose(id)}
                        draggable={movable}
                        onDragStart={(e) => {
                          if (!movable) {
                            e.preventDefault()
                            return
                          }
                          grip.current = id
                          e.dataTransfer.effectAllowed = 'move'
                          e.dataTransfer.setData('text/plain', id)
                          dragging(id)
                        }}
                        onDragEnd={clear}
                        onKeyDown={(e) => {
                          if (!e.altKey || !['ArrowUp', 'ArrowDown'].includes(e.key)) return
                          e.preventDefault()
                          if (e.key === 'ArrowUp') up?.()
                          else down?.()
                        }}
                      >
                        {movable ? <GripVertical size={15} aria-hidden /> : glyph(b)}
                        <span className="yss-info">
                          <span>{name}</span>
                          <small>
                            {id}
                            {b ? ' · ' + b.span + '/12' : ''}
                          </small>
                        </span>
                      </button>
                      {s.ids.length > 1 && <Actions name={name} up={up} down={down} />}
                    </div>
                  )
                })}
                {!s.ids.length && (
                  <span className="yss-empty">
                    <SquareDashed size={14} aria-hidden />
                    未放置组件
                  </span>
                )}
              </div>
            </div>
          )
        })}
      </div>
      {place && (layout || active) && (
        <div className="yss-fields">
          {layout && (
            <div className="yss-field">
              <span>所在区域</span>
              <Select
                disabled={readOnly}
                aria-label="所在区域"
                value={place.key}
                onChange={(e) => {
                  const dest = all.find((s) => s.key === e.currentTarget.value)
                  if (dest) move(current, dest)
                }}
              >
                {all
                  .filter((s) => admits(current, s.key))
                  .map((s) => (
                    <option key={s.key} value={s.key}>
                      {s.title}
                    </option>
                  ))}
              </Select>
            </div>
          )}
          {active && (
            <SpanControl
              disabled={readOnly}
              value={active.span}
              change={(span) => replace({ ...active, span })}
            />
          )}
        </div>
      )}
      <div className="yss-note" role="status">
        {report || (readOnly ? '只读布局' : '拖动调整位置，或按 Alt + ↑ / ↓ 排序。')}
      </div>
    </section>
  )
}

function TitleField({
  title,
  value,
  placeholder,
  disabled,
  optional,
  save,
  cancel,
}: {
  title: string
  value: string
  placeholder?: string
  disabled?: boolean
  optional?: boolean
  save: (value: string) => void
  cancel?: () => void
}) {
  const [draft, type] = useState(value)
  const input = useRef<HTMLInputElement>(null)
  const submitted = useRef(false)
  const text = draft.trim()
  const bad = (!optional && !text) || /[\u0000-\u001f]|<\/?[a-z!][^>]*>/i.test(text)
  useLayoutEffect(() => {
    if (cancel) {
      input.current?.focus()
      input.current?.select()
    }
  }, [])
  function apply() {
    if (disabled || bad || submitted.current) return
    if (value !== text || cancel) {
      // A keyed editor can receive blur again as the host applies its new title.
      submitted.current = true
      save(text)
    }
    type(text)
  }
  return (
    <div className="yss-field">
      <span>{title}</span>
      <div className="yss-title">
        <Input
          ref={input}
          aria-label={title}
          value={draft}
          placeholder={placeholder}
          disabled={disabled}
          maxLength={optional ? 40 : 80}
          aria-invalid={bad}
          onChange={(e) => {
            submitted.current = false
            type(e.currentTarget.value)
          }}
          onBlur={() => {
            if (!cancel) apply()
          }}
          onKeyDown={(e) => {
            if (e.nativeEvent.isComposing) return
            if (e.key === 'Enter') {
              e.preventDefault()
              apply()
            }
            if (e.key === 'Escape') {
              e.preventDefault()
              e.stopPropagation()
              type(value)
              cancel?.()
            }
          }}
        />
        <button
          type="button"
          className="yss-icon yss-save"
          disabled={disabled || bad || (!cancel && text === value)}
          aria-label={'保存' + title}
          title="保存"
          onMouseDown={(e) => e.preventDefault()}
          onClick={apply}
        >
          <Check size={16} aria-hidden />
        </button>
        {cancel && (
          <button type="button" className="yss-icon" aria-label="取消重命名" onClick={cancel}>
            <X size={16} aria-hidden />
          </button>
        )}
      </div>
      {bad && (
        <small role="alert" className="yss-warning">
          {text ? '请输入单行纯文本。' : '标题不能为空。'}
        </small>
      )}
    </div>
  )
}

function changeMode(plan: PagePlan, b: PageBinding, value: string) {
  const main = primaryId(b.component)
  const component = implementation(main, value)
  const next = { ...b, component }
  if (component === main && value !== families[main]?.[0]?.value) next.mode = value
  else delete next.mode
  // A visual change must not expose a protected column or grant a write action.
  const field = plan.fields.find((f) => f.name === b.field)
  if (!field) return
  if (component === 'PasswordInput' || component === 'PinInput') {
    if (field.control !== component) return
  } else if (isPrivate(field)) return
  if (component === 'TimePicker' && next.mode && !schedulingField(component, next.mode, field)) return
  if (component === 'Calendar' && next.mode !== 'schedule') delete next.extra
  const actions = actionsFor(component, next.mode)
  if (!actions.includes(next.action)) {
    const safe = actions.find((a) => a === 'select' || a === 'filter' || a === 'observe')
    if (!safe) return
    next.action = safe
    next.target = 'page'
  }
  return cleanBindingLinks(next)
}

const metrics = { count: '记录数', sum: '合计', average: '平均值', max: '最大值', min: '最小值' }
export function PropertyPanel(props: PropertyPanelProps) {
  const { plan, disabled } = props
  const { current, active, readOnly, choose, commit, replace } = useStructure(props)
  const [filter, find] = useState('')
  const columns = plan.columns
  const fields = [...columns, ...plan.fields.map((f) => f.name).filter((n) => !columns.includes(n))].filter(
    (name) => name.toLowerCase().includes(filter.trim().toLowerCase()),
  )
  const modes = active && families[primaryId(active.component)]
  const chart = active && boundTypes.get(active.component)?.family === 'chart'
  function title(text: string) {
    if (!active) return commit({ ...plan, title: text })
    const next = { ...active }
    if (text) next.label = text
    else delete next.label
    replace(next)
  }
  return (
    <section className="yss yuani-property-panel" aria-label="属性面板">
      <Heading icon={<Settings2 size={17} aria-hidden />} title="属性面板">
        <span className="yss-count">{current}</span>
      </Heading>
      <Select
        aria-label="属性对象"
        value={current}
        disabled={disabled}
        onChange={(e) => choose(e.currentTarget.value)}
      >
        <option value="page">页面</option>
        <option value="table">主表</option>
        {plan.bindings.map((b) => (
          <option key={b.id} value={b.id}>
            {nodeName(b) + ' · ' + b.id}
          </option>
        ))}
      </Select>
      <div key={current} className="yss-block">
        {current === 'page' && (
          <>
            <TitleField
              key={plan.title}
              title="页面标题"
              value={plan.title}
              disabled={readOnly}
              save={title}
            />
            <div className="yss-field">
              <PageMotionPicker
                value={plan.motion}
                effects={plan.motionEffects}
                disabled={readOnly}
                onChange={(motion, effects) => commit(withPageMotion(plan, motion, effects))}
              />
            </div>
            <div className="yss-field">
              <span>表单打开方式</span>
              <Segmented
                block
                aria-label="表单打开方式"
                value={plan.form}
                options={[
                  { value: 'drawer', label: '侧边抽屉' },
                  { value: 'dialog', label: '弹窗' },
                ]}
                disabled={readOnly}
                onChange={(v) => commit({ ...plan, form: v === 'drawer' ? 'drawer' : 'dialog' })}
              />
            </div>
            <label className="yss-option">
              <span>数据分析视图</span>
              <Switch
                aria-label="数据分析视图"
                checked={plan.analytics}
                disabled={readOnly}
                onChange={() => commit({ ...plan, analytics: !plan.analytics })}
              />
            </label>
          </>
        )}
        {current === 'table' && (
          <>
            <div className="yss-field">
              <span>点击表格行</span>
              <Select
                aria-label="点击表格行"
                value={plan.rowAction}
                disabled={readOnly}
                onChange={(e) =>
                  commit({ ...plan, rowAction: e.currentTarget.value as PagePlan['rowAction'] })
                }
              >
                <option value="select">选中并联动</option>
                <option value="detail" disabled={!plan.actions.includes('detail')}>
                  查看详情
                </option>
                <option value="edit" disabled={!plan.actions.includes('edit')}>
                  打开编辑
                </option>
              </Select>
            </div>
            <div className="yss-lane-head">
              <span>展示列</span>
              <small>
                {columns.length} / {plan.fields.length}
              </small>
            </div>
            {plan.fields.length > 6 && (
              <Input
                aria-label="查找展示列"
                placeholder="查找字段"
                disabled={disabled}
                value={filter}
                onChange={(e) => find(e.currentTarget.value)}
              />
            )}
            <div className="yss-columns" role="group" aria-label="展示列">
              {fields.map((name) => {
                const index = columns.indexOf(name)
                const shown = index >= 0
                function shift(delta: number) {
                  commit({ ...plan, columns: moved(columns, name, index + delta) })
                }
                return (
                  <div className="yss-column" key={name}>
                    <label>
                      <Checkbox
                        checked={shown}
                        disabled={readOnly || (shown && columns.length === 1)}
                        onChange={() =>
                          commit({
                            ...plan,
                            columns: shown ? columns.filter((n) => n !== name) : [...columns, name],
                          })
                        }
                      />
                      <span>{name}</span>
                    </label>
                    {shown && (
                      <Actions
                        name={name}
                        up={!readOnly && index > 0 ? () => shift(-1) : undefined}
                        down={!readOnly && index < columns.length - 1 ? () => shift(1) : undefined}
                      />
                    )}
                  </div>
                )
              })}
              {!fields.length && <span className="yss-empty">未找到字段</span>}
            </div>
            <details className="yss-options">
              <summary>表格功能</summary>
              <div className="yss-toggles">
                {(Object.keys(tableOptions) as (keyof typeof tableOptions)[]).map((key) => (
                  <label className="yss-option" key={key}>
                    <span>{tableOptions[key]}</span>
                    <Switch
                      aria-label={tableOptions[key]}
                      disabled={readOnly}
                      checked={!!plan.table?.[key]}
                      onChange={() =>
                        commit({ ...plan, table: { ...plan.table, [key]: !plan.table?.[key] } })
                      }
                    />
                  </label>
                ))}
              </div>
            </details>
          </>
        )}
        {active && (
          <>
            <TitleField
              key={active.label ?? ''}
              title="组件标题"
              value={active.label ?? ''}
              optional
              placeholder={controlLabel(active.component, active.mode)}
              disabled={readOnly}
              save={title}
            />
            <div className="yss-fields">
              <SpanControl
                disabled={readOnly}
                value={active.span}
                change={(span) => replace({ ...active, span })}
              />
              {modes && (
                <div className="yss-field">
                  <span>组件模式</span>
                  <Select
                    aria-label="组件模式"
                    value={aliasMode(active.component) ?? active.mode ?? modes[0].value}
                    disabled={readOnly}
                    onChange={(e) => {
                      const next = changeMode(plan, active, e.currentTarget.value)
                      if (next) replace(next)
                    }}
                  >
                    {modes.map((m) => (
                      <option value={m.value} key={m.value} disabled={!changeMode(plan, active, m.value)}>
                        {m.label}
                      </option>
                    ))}
                  </Select>
                </div>
              )}
              {chart && (
                <>
                  <div className="yss-field">
                    <span>数值指标</span>
                    <Select
                      disabled={readOnly}
                      aria-label="数值指标"
                      value={active.value}
                      onChange={(e) => {
                        const value = e.currentTarget.value
                        replace({
                          ...active,
                          value,
                          aggregate: value ? (active.value ? active.aggregate : 'sum') : 'count',
                        })
                      }}
                    >
                      <option value="">按记录数</option>
                      {plan.fields
                        .filter((f) => !isPrivate(f) && (isNumericTarget(f) || f.name === active.value))
                        .map((f) => (
                          <option key={f.name} value={f.name}>
                            {f.name}
                          </option>
                        ))}
                    </Select>
                  </div>
                  <div className="yss-field">
                    <span>聚合方式</span>
                    <Select
                      disabled={readOnly || !active.value}
                      aria-label="聚合方式"
                      value={active.value ? active.aggregate : 'count'}
                      onChange={(e) =>
                        replace({ ...active, aggregate: e.currentTarget.value as PageBinding['aggregate'] })
                      }
                    >
                      {Object.entries(metrics).map(([id, label]) => (
                        <option key={id} value={id}>
                          {label}
                        </option>
                      ))}
                    </Select>
                  </div>
                </>
              )}
            </div>
            <div className="yss-note">
              {controlLabel(active.component, active.mode)} ·{' '}
              {[active.field, active.value, active.group, active.extra].filter(Boolean).join(' / ')}
            </div>
          </>
        )}
      </div>
    </section>
  )
}

export function PageNavigator({
  items,
  activeId,
  onSelect,
  onAdd,
  onRename,
  onRemove,
  onMove,
  disabled,
}: PageNavigatorProps) {
  const [local, select] = useState<string>()
  const [pending, setPending] = useState<{ id: string; action: 'rename' | 'remove' }>()
  const root = useRef<HTMLElement>(null)
  const active = items.find((item) => item.id === (activeId ?? local)) ?? items[0]
  const current = active?.id
  useLayoutEffect(() => setPending(undefined), [current])
  const index = active ? items.indexOf(active) : -1
  const editing = active && pending?.id === current ? pending?.action : undefined
  function focus() {
    const nav = root.current
    requestAnimationFrame(() => {
      const page = nav?.querySelector<HTMLButtonElement>('[aria-current=page]')
      const add = nav?.querySelector<HTMLButtonElement>('[aria-label=新增页面]')
      ;(page ?? add)?.focus()
    })
  }
  function finish() {
    setPending(undefined)
    focus()
  }
  function move(offset: number) {
    if (disabled || !active || index + offset < 0 || index + offset >= items.length) return
    onMove?.(active.id, index + offset)
  }
  return (
    <nav className="yss yuani-page-navigator" ref={root} aria-label="页面导航">
      <Heading icon={<Files size={17} aria-hidden />} title="页面导航">
        <span className="yss-count">{items.length}</span>
        {onAdd && (
          <button
            type="button"
            className="yss-pill"
            aria-label="新增页面"
            disabled={disabled}
            onClick={() => {
              setPending(undefined)
              onAdd()
            }}
          >
            <Plus size={15} aria-hidden />
            新增
          </button>
        )}
      </Heading>
      <div className="yss-pages" onKeyDown={arrowFocus}>
        {items.map((item, i) => (
          <button
            key={item.id}
            type="button"
            className="yss-node"
            data-yss-item=""
            data-page-id={item.id}
            disabled={disabled}
            aria-current={current === item.id ? 'page' : undefined}
            onClick={() => {
              setPending(undefined)
              select(item.id)
              onSelect?.(item.id)
            }}
            onKeyDown={(e) => {
              if (current !== item.id) return
              if (e.key === 'F2' && onRename) {
                e.preventDefault()
                setPending({ id: item.id, action: 'rename' })
              }
              if (e.altKey && onMove && (e.key === 'ArrowUp' || e.key === 'ArrowDown')) {
                e.preventDefault()
                move(e.key === 'ArrowUp' ? -1 : 1)
              }
            }}
          >
            <small aria-hidden className="yss-number">
              {String(i + 1).padStart(2, '0')}
            </small>
            <span className="yss-info">{item.title}</span>
            {item.id === current && <Check size={16} aria-hidden />}
          </button>
        ))}
        {!items.length && <span className="yss-empty">还没有页面</span>}
      </div>
      {active &&
        (editing === 'rename' && onRename ? (
          <TitleField
            key={active.id}
            title="页面名称"
            value={active.title}
            disabled={disabled}
            save={(text) => {
              if (text !== active.title) onRename(active.id, text)
              finish()
            }}
            cancel={finish}
          />
        ) : editing === 'remove' && onRemove ? (
          <ConfirmRemoval
            disabled={disabled}
            message={'确定移除「' + active.title + '」？'}
            cancel={finish}
            remove={() => {
              onRemove(active.id)
              finish()
            }}
          />
        ) : (
          (onRename || onRemove || onMove) && (
            <div className="yss-foot">
              {onMove && (
                <Actions
                  name="当前页面"
                  up={disabled || !index ? undefined : () => move(-1)}
                  down={disabled || index === items.length - 1 ? undefined : () => move(1)}
                />
              )}
              {onRename && (
                <button
                  type="button"
                  className="yss-pill"
                  aria-label="重命名页面"
                  disabled={disabled}
                  onClick={() => setPending({ id: active.id, action: 'rename' })}
                >
                  <PencilLine size={14} aria-hidden />
                  重命名
                </button>
              )}
              {onRemove && (
                <button
                  type="button"
                  className="yss-pill yss-danger"
                  aria-label="移除页面"
                  disabled={disabled}
                  onClick={() => setPending({ id: active.id, action: 'remove' })}
                >
                  <Trash2 size={14} aria-hidden />
                  移除
                </button>
              )}
            </div>
          )
        ))}
    </nav>
  )
}
