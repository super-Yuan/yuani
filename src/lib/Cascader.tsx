import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check, ChevronDown, ChevronLeft, ChevronRight, ListTree, LoaderCircle, RotateCw } from 'lucide-react'
import { useYuaniLocale } from './localeContext.ts'
import type { TreeNode } from './Tree.tsx'
import { anchorPopover } from './popover.ts'

export type CascaderProps = Pick<
  ComponentPropsWithRef<'button'>,
  | 'id'
  | 'name'
  | 'form'
  | 'ref'
  | 'style'
  | 'className'
  | 'disabled'
  | 'aria-label'
  | 'aria-labelledby'
  | 'aria-describedby'
  | 'aria-invalid'
> & {
  options: readonly TreeNode[]
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (path: string[]) => void
  clearable?: boolean
  placeholder?: string
  searchable?: boolean
  searchPlaceholder?: string
  onSearch?: (query: string) => void
  filterNode?: (node: TreeNode, query: string, path: readonly TreeNode[]) => boolean
  allowBranch?: boolean
  renderLabel?: (node: TreeNode, level: number) => ReactNode
  onPathChange?: (path: string[]) => void
  loadChildren?: (node: TreeNode, signal: AbortSignal, path: readonly string[]) => Promise<readonly TreeNode[]>
  onLoadError?: (error: unknown, node: TreeNode) => void
}

const empty: readonly string[] = []

function resolve(nodes: readonly TreeNode[], path: readonly string[]) {
  const found: TreeNode[] = []
  for (const key of path) {
    const node = nodes.find((item) => item.value === key)
    if (!node) break
    found.push(node)
    nodes = node.children ?? []
  }
  return found
}

export function Cascader({
  options: source,
  value,
  defaultValue = empty,
  onChange,
  clearable = true,
  placeholder,
  searchable,
  searchPlaceholder,
  onSearch,
  filterNode,
  allowBranch,
  renderLabel,
  onPathChange,
  loadChildren,
  onLoadError,
  className,
  style,
  id,
  name,
  form,
  ref,
  disabled,
  'aria-describedby': description,
  'aria-invalid': invalid,
  ...label
}: CascaderProps) {
  const uid = useId()
  const { t } = useYuaniLocale()
  const finder = useRef<HTMLInputElement>(null)
  const [query, search] = useState('')
  const [index, highlight] = useState(0)
  const [loaded, cache] = useState(new Map<string, readonly TreeNode[]>())
  const [failure, fail] = useState<string>()
  const retry = useRef<HTMLButtonElement>(null)
  const term = searchable ? query.trim() : ''
  // Values only need to be unique among siblings. A branch cache must use
  // the full path, including when different parents share the same child ID.
  const options = useMemo(() => {
    if (!loaded.size || !loadChildren) return source
    function attach(nodes: readonly TreeNode[], prefix: string[]): TreeNode[] {
      return nodes.map((node) => {
        const path = [...prefix, node.value]
        const children = node.children ?? (node.lazy ? loaded.get(JSON.stringify(path)) : undefined)
        return children ? { ...node, children: attach(children, path) } : node
      })
    }
    return attach(source, [])
  }, [source, loaded, loadChildren])
  function lazy(node?: TreeNode) {
    return !!(node?.lazy && !node.children && loadChildren)
  }
  function branch(node?: TreeNode) {
    return !!node?.children?.length || lazy(node)
  }
  const results = useMemo(() => {
    const matches: TreeNode[][] = []
    if (!term) return matches
    const needle = term.normalize('NFKC').toLowerCase()
    function visit(nodes: readonly TreeNode[], parent: TreeNode[]) {
      for (const node of nodes) {
        if (node.disabled) continue
        const path = [...parent, node]
        if ((!node.children?.length || allowBranch) &&
          (filterNode ? filterNode(node, term, path) :
            path.map((item) => item.label).join(' / ').normalize('NFKC').toLowerCase().includes(needle)))
          matches.push(path)
        if (node.children) visit(node.children, path)
      }
    }
    visit(options, [])
    return matches
  }, [options, term, allowBranch, filterNode])
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const active = useRef<HTMLButtonElement>(null)
  const [local, setLocal] = useState(defaultValue)
  const [visible, setVisible] = useState(false)
  const [trail, explore] = useState<readonly string[]>(empty)
  const [cursor, point] = useState<string>()
  useImperativeHandle(ref, () => trigger.current!, [])

  const path = value ?? local
  const picked = resolve(options, path)
  const stale =
    picked.length !== path.length || (!allowBranch && branch(picked.at(-1))) || picked.some((n) => n.disabled)
  const text = picked.map((n) => n.label).join(' / ')
  const blocked = disabled || !options.length
  const open = visible && !blocked
  // Browsing a branch never changes the submitted path. Only a leaf commits.
  const parents = resolve(options, trail)
  const pending = lazy(parents.at(-1))
  const branchId = JSON.stringify(trail)
  const failed = pending && failure === branchId
  const columns = [options, ...parents.map((n) => n.children ?? [])]
  const last = columns.at(-1)!
  const target = last.find((n) => !n.disabled && n.value === cursor) ?? last.find((n) => !n.disabled)
  const focused = Math.min(index, results.length - 1)
  const requested = pending && open ? parents.at(-1) :
    picked.length < path.length && lazy(picked.at(-1)) && !picked.some((n) => n.disabled) ? picked.at(-1) : undefined
  const requestKey = requested ? JSON.stringify(pending && open ? trail : path.slice(0, picked.length)) : ''
  const handlers = useRef({ loadChildren, onLoadError })
  useLayoutEffect(() => { handlers.current = { loadChildren, onLoadError } }, [loadChildren, onLoadError])
  useLayoutEffect(() => {
    const load = handlers.current.loadChildren
    if (!requested || !load || blocked || requestKey === failure) return
    const request = new AbortController()
    Promise.resolve().then(() => load(requested, request.signal, JSON.parse(requestKey))).then((children) => {
      if (!request.signal.aborted) cache((prev) => new Map(prev).set(requestKey, children))
    }).catch((error) => {
      if (request.signal.aborted) return
      fail(requestKey)
      handlers.current.onLoadError?.(error, requested)
    })
    return () => request.abort()
  }, [blocked, requestKey, failure])

  useLayoutEffect(() => {
    const owner = trigger.current!.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || !trigger.current) return
        setLocal(defaultValue)
        setVisible(false)
      })
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  useLayoutEffect(() => {
    const el = panel.current!
    if (!open) {
      if (typeof el.hidePopover === 'function' && el.matches(':popover-open')) el.hidePopover()
      setVisible(false)
      return
    }
    if (parents.length !== trail.length || parents.some((n) => n.disabled || !branch(n))) {
      const broken = parents.findIndex((n) => n.disabled || !branch(n))
      const depth = broken < 0 ? parents.length : broken
      explore(trail.slice(0, depth))
      point(trail[depth])
      return
    }
    const button = trigger.current!
    return anchorPopover(button, el, () => setVisible(false), {
      width: Math.max(378, button.offsetWidth),
      maxHeight: 310,
    })
  }, [open, options, trail, clearable, term, failed])

  useLayoutEffect(() => {
    if (!open) return
    const el = panel.current!
    if (term) {
      el.querySelector<HTMLElement>('[data-highlighted]')?.scrollIntoView({ block: 'nearest' })
      return
    }
    const viewport = el.querySelector<HTMLElement>('.yuani-cascade-columns')!
    viewport.scrollLeft = getComputedStyle(viewport).direction === 'rtl' ? -viewport.scrollWidth : viewport.scrollWidth
    const item = active.current
    if (finder.current && (document.activeElement === finder.current || (!trail.length && searchable))) {
      finder.current.focus({ preventScroll: true })
      return
    }
    const destination = retry.current ?? item ?? el
    destination.focus({ preventScroll: true })
    item?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [open, trail, target?.value, failed, term, focused, searchable])

  function show(fromEnd = false) {
    search('')
    highlight(0)
    const initial = stale ? empty : path
    explore(initial.slice(0, -1))
    point(initial.at(-1) ?? (fromEnd ? options.filter((n) => !n.disabled).at(-1)?.value : undefined))
    setVisible(true)
  }
  function close() {
    setVisible(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function commit(next: string[]) {
    close()
    if (next.length === path.length && next.every((key, i) => key === path[i])) return
    if (value === undefined) setLocal(next)
    onChange?.(next)
  }
  function back() {
    point(trail.at(-1))
    explore(trail.slice(0, -1))
    onPathChange?.(trail.slice(0, -1))
  }
  function choose(node: TreeNode, level: number) {
    const next = [...trail.slice(0, level), node.value]
    if (!branch(node)) return commit(next)
    explore(next)
    onPathChange?.(next)
    point(next.every((key, i) => key === path[i]) ? path[next.length] : undefined)
  }
  function chooseResult(nodes: TreeNode[]) {
    const next = nodes.map((node) => node.value)
    if (!lazy(nodes.at(-1)) || allowBranch) return commit(next)
    search('')
    explore(next)
    onPathChange?.(next)
    point(undefined)
    panel.current?.focus({ preventScroll: true })
  }
  function navigate(e: KeyboardEvent<HTMLSpanElement>) {
    if (!open || e.altKey || e.ctrlKey || e.metaKey || e.nativeEvent.isComposing || e.keyCode === 229) return
    if (e.target === finder.current) {
      if (e.key === 'Escape') {
        if (query) { search(''); onSearch?.('') }
        else close()
      } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        if (!term) (retry.current ?? active.current)?.focus()
        else if (results.length) highlight((focused + (e.key === 'ArrowDown' ? 1 : -1) + results.length) % results.length)
      } else if (e.key === 'Enter') {
        if (term && results[focused]) chooseResult(results[focused])
        else if (!term && target) {
          panel.current?.focus({ preventScroll: true })
          choose(target, trail.length)
        }
      } else return
      e.preventDefault()
      e.stopPropagation()
      return
    }
    const enabled = last.filter((n) => !n.disabled)
    const index = target ? enabled.indexOf(target) : -1
    switch (e.key) {
      case 'ArrowDown':
        point(enabled[index + 1]?.value ?? enabled[0]?.value)
        break
      case 'ArrowUp':
        point(enabled[index - 1]?.value ?? enabled.at(-1)?.value)
        break
      case 'Home':
        point(enabled[0]?.value)
        break
      case 'End':
        point(enabled.at(-1)?.value)
        break
      case 'ArrowLeft':
        if (trail.length) back()
        break
      case 'ArrowRight':
        if (target && branch(target)) choose(target, trail.length)
        break
      case 'Escape':
        close()
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
  }

  return (
    <span
      className={['yuani-select', 'yuani-cascader', className].filter(Boolean).join(' ')}
      style={style}
      onKeyDown={navigate}
    >
      <button
        type="button"
        id={id}
        form={form}
        ref={trigger}
        className="yuani-select-trigger"
        {...label}
        disabled={blocked}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={uid}
        aria-invalid={invalid ?? stale}
        aria-describedby={[description, uid + '-value'].filter(Boolean).join(' ')}
        onClick={() => (open ? close() : show())}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
            e.preventDefault()
            e.stopPropagation()
            show(e.key === 'ArrowUp')
          }
        }}
      >
        <ListTree size={16} aria-hidden />
        <span id={uid + '-value'} key={text} className="yuani-select-value" data-empty={!text || undefined}>
          {text || (placeholder ?? t('请选择'))}
        </span>
        <ChevronDown size={16} className="yuani-select-arrow" aria-hidden />
      </button>
      {name &&
        path.map((key, i) => (
          <input type="hidden" key={i} name={name} value={key} form={form} disabled={blocked || stale} />
        ))}
      <span
        ref={panel}
        id={uid}
        popover="manual"
        role="dialog"
        aria-label={t('选择路径')}
        tabIndex={-1}
        className="yuani-select-popup yuani-cascade-panel"
        data-open={open || undefined}
        onClick={(e) => {
          e.preventDefault()
          e.stopPropagation()
        }}
      >
        <span className="yuani-cascade-heading">
          {parents.length > 0 && (
            <button type="button" aria-label={t('返回上一级')} onClick={back}>
              <ChevronLeft size={16} aria-hidden />
            </button>
          )}
          <span role="status">{parents.length ? parents.map((n) => n.label).join(' / ') : t('选择路径')}</span>
          {allowBranch && parents.length > 0 && !term && (
            <button type="button" onClick={() => commit([...trail])}>{t('选择本级')}</button>
          )}
          {clearable && path.length > 0 && (
            <button type="button" onClick={() => commit([])}>
              {t('清空')}
            </button>
          )}
        </span>
        {searchable && (
          <span className="yuani-cascade-search">
            <input type="search" className="yuani-input" ref={finder}
              role="combobox" aria-expanded={open && !!term} autoComplete="off"
              aria-controls={term ? uid + '-results' : undefined}
              aria-activedescendant={focused >= 0 ? uid + '-match-' + focused : undefined}
              aria-label={searchPlaceholder ?? t('搜索路径')} placeholder={searchPlaceholder ?? t('搜索路径')}
              value={query}
              onChange={(e) => { search(e.currentTarget.value); highlight(0); onSearch?.(e.currentTarget.value) }} />
          </span>
        )}
        {term ? (
          <span role="listbox" id={uid + '-results'} aria-label={t('搜索路径')} className="yuani-cascade-list">
            {results.map((nodes, i) => {
              const item = nodes.at(-1)!
              return (
                <button key={JSON.stringify(nodes.map((n) => n.value))} type="button" role="option" tabIndex={-1}
                  id={uid + '-match-' + i} data-highlighted={focused === i || undefined}
                  aria-selected={nodes.length === path.length && nodes.every((n, level) => n.value === path[level])}
                  onMouseDown={(e) => e.preventDefault()} onClick={() => chooseResult(nodes)}>
                  {item.icon}
                  <span>{nodes.map((n) => n.label).join(' / ')}</span>
                  {lazy(item) && !allowBranch && <ChevronRight size={14} aria-hidden />}
                </button>
              )
            })}
            {!results.length && <span role="status">{t('没有匹配的选项')}</span>}
          </span>
        ) : (
        <span className="yuani-cascade-columns">
          {columns.map((nodes, level) => (
            <span
              key={JSON.stringify(trail.slice(0, level))}
              role="listbox"
              aria-label={level === 0 ? t('第一级') : parents[level - 1].label}
              className="yuani-cascade-list"
            >
              {level === trail.length && pending && (failed ? (
                <button ref={retry} type="button" onClick={() => fail(undefined)}>
                  <RotateCw size={15} aria-hidden />{t('加载失败，重试')}
                </button>
              ) : (
                <span role="status"><LoaderCircle className="yuani-cascade-loader" size={15} aria-hidden />{t('正在查找…')}</span>
              ))}
              {nodes.map((node) => {
                const current = level === trail.length && node === target
                const chosen =
                  level < trail.length
                    ? trail[level] === node.value
                    : path[level] === node.value && trail.every((key, i) => key === path[i])
                return (
                  <button
                    type="button"
                    role="option"
                    aria-label={node.label}
                    key={node.value}
                    aria-selected={chosen}
                    disabled={node.disabled}
                    tabIndex={current ? 0 : -1}
                    ref={current ? active : undefined}
                    onClick={() => choose(node, level)}
                  >
                    {node.icon}
                    <span>{renderLabel ? renderLabel(node, level) : node.label}</span>
                    {branch(node) ? (
                      <ChevronRight size={14} aria-hidden />
                    ) : (
                      chosen && <Check className="yuani-select-check" size={15} aria-hidden />
                    )}
                  </button>
                )
              })}
            </span>
          ))}
        </span>)}
      </span>
    </span>
  )
}
