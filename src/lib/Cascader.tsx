import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
} from 'react'
import { Check, ChevronDown, ChevronLeft, ChevronRight, ListTree } from 'lucide-react'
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
  options,
  value,
  defaultValue = empty,
  onChange,
  clearable = true,
  placeholder = '请选择',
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
    picked.length !== path.length || !!picked.at(-1)?.children?.length || picked.some((n) => n.disabled)
  const text = picked.map((n) => n.label).join(' / ')
  const blocked = disabled || !options.length
  const open = visible && !blocked
  // Browsing a branch never changes the submitted path. Only a leaf commits.
  const parents = resolve(options, trail)
  const columns = [options, ...parents.map((n) => n.children ?? [])]
  const last = columns.at(-1)!
  const target = last.find((n) => !n.disabled && n.value === cursor) ?? last.find((n) => !n.disabled)

  useLayoutEffect(() => {
    const owner = trigger.current!.form
    function reset() {
      setLocal(defaultValue)
      setVisible(false)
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
    if (parents.length !== trail.length || parents.some((n) => n.disabled || !n.children?.length)) {
      explore(empty)
      point(undefined)
      return
    }
    const button = trigger.current!
    return anchorPopover(button, el, () => setVisible(false), {
      width: Math.max(378, button.offsetWidth),
      maxHeight: 310,
    })
  }, [open, options, trail, clearable])

  useLayoutEffect(() => {
    if (!open) return
    const el = panel.current!
    const viewport = el.querySelector<HTMLElement>('.yuani-cascade-columns')!
    viewport.scrollLeft = viewport.scrollWidth
    const item = active.current
    const destination = item ?? el
    destination.focus({ preventScroll: true })
    item?.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }, [open, trail, target?.value])

  function show(fromEnd = false) {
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
  }
  function choose(node: TreeNode, level: number) {
    const next = [...trail.slice(0, level), node.value]
    if (!node.children?.length) return commit(next)
    explore(next)
    point(next.every((key, i) => key === path[i]) ? path[next.length] : undefined)
  }
  function navigate(e: KeyboardEvent<HTMLSpanElement>) {
    if (!open || e.altKey || e.ctrlKey || e.metaKey) return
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
        if (target?.children?.length) choose(target, trail.length)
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
          {text || placeholder}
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
        aria-label="选择路径"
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
            <button type="button" aria-label="返回上一级" onClick={back}>
              <ChevronLeft size={16} aria-hidden />
            </button>
          )}
          <span role="status">{parents.length ? parents.map((n) => n.label).join(' / ') : '选择路径'}</span>
          {clearable && path.length > 0 && (
            <button type="button" onClick={() => commit([])}>
              清空
            </button>
          )}
        </span>
        <span className="yuani-cascade-columns">
          {columns.map((nodes, level) => (
            <span
              key={JSON.stringify(trail.slice(0, level))}
              role="listbox"
              aria-label={level === 0 ? '第一级' : parents[level - 1].label}
              className="yuani-cascade-list"
            >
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
                    key={node.value}
                    aria-selected={chosen}
                    disabled={node.disabled}
                    tabIndex={current ? 0 : -1}
                    ref={current ? active : undefined}
                    onClick={() => choose(node, level)}
                  >
                    {node.icon}
                    <span>{node.label}</span>
                    {node.children?.length ? (
                      <ChevronRight size={14} aria-hidden />
                    ) : (
                      chosen && <Check className="yuani-select-check" size={15} aria-hidden />
                    )}
                  </button>
                )
              })}
            </span>
          ))}
        </span>
      </span>
    </span>
  )
}
