import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithoutRef,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { Check, ChevronDown, X } from 'lucide-react'
import { useFlow } from './Layout.tsx'

export type TagTone = 'neutral' | 'primary' | 'success' | 'warning' | 'danger' | 'info'
type Base = Pick<
  ComponentPropsWithoutRef<'span'>,
  'id' | 'className' | 'style' | 'aria-label' | 'aria-labelledby' | 'aria-describedby'
> & {
  tone?: TagTone
  disabled?: boolean
  closable?: boolean
}
export type TagOption = {
  value: string
  label?: string
  icon?: ReactNode
  tone?: TagTone
  disabled?: boolean
  closable?: boolean
}
type Single = Base & {
  mode?: 'single'
  children: ReactNode
  icon?: ReactNode
  checkable?: boolean
  checked?: boolean
  defaultChecked?: boolean
  onChange?: (checked: boolean) => void
  onClose?: () => void
}
type Group = Base & {
  mode: 'group'
  options: readonly (string | TagOption)[]
  selection?: 'single' | 'multiple' | 'none'
  value?: readonly string[]
  defaultValue?: readonly string[]
  onChange?: (values: string[]) => void
  onClose?: (value: string) => void
  maxVisible?: number
  name?: string
  form?: string
}
export type TagProps = Single | Group

export function Tag(props: TagProps) {
  return props.mode === 'group' ? <TagGroup {...props} /> : <SingleTag {...props} />
}

function SingleTag({
  mode: _,
  children,
  icon,
  disabled,
  className,
  checkable,
  checked,
  defaultChecked,
  onChange,
  onClose,
  closable = !!onClose,
  tone = 'primary',
  'aria-label': label,
  'aria-labelledby': labelled,
  'aria-describedby': description,
  ...props
}: Single) {
  const uid = useId()
  const [closed, hide] = useState(false)
  const [local, set] = useState(defaultChecked ?? false)
  const active = checked ?? local
  const selectable = checkable ?? (checked !== undefined || defaultChecked !== undefined || !!onChange)
  if (closed) return null
  function close() {
    if (disabled || !closable) return
    if (onClose) onClose()
    else hide(true)
  }
  const content = (
    <>
      {selectable && (
        <span aria-hidden className="yuani-tag-check">
          <Check size={14} strokeWidth={2.6} />
        </span>
      )}
      {icon && (
        <span aria-hidden className="yuani-tag-icon">
          {icon}
        </span>
      )}
      <span id={uid} className="yuani-tag-label">
        {children}
      </span>
    </>
  )
  const aria = { 'aria-label': label, 'aria-labelledby': labelled, 'aria-describedby': description }
  return (
    <span
      {...props}
      className={['yuani-tag', className].filter(Boolean).join(' ')}
      data-tone={tone}
      data-disabled={disabled || undefined}
      data-selected={selectable ? String(active) : undefined}
    >
      {selectable ? (
        <button
          type="button"
          {...aria}
          className="yuani-tag-main"
          aria-pressed={active}
          disabled={disabled}
          onClick={() => {
            if (checked === undefined) set(!active)
            onChange?.(!active)
          }}
          onKeyDown={(e) => {
            if (closable && (e.key === 'Delete' || e.key === 'Backspace')) {
              e.preventDefault()
              e.stopPropagation()
              close()
            }
          }}
        >
          {content}
        </button>
      ) : (
        <span className="yuani-tag-main" {...aria}>
          {content}
        </span>
      )}
      {closable && (
        <button
          type="button"
          className="yuani-tag-close"
          aria-labelledby={uid + '-close ' + (labelled ?? uid)}
          title="移除标签"
          disabled={disabled}
          onClick={close}
        >
          <span className="yuani-tag-sr" id={uid + '-close'}>
            移除
          </span>
          <X size={14} aria-hidden />
        </button>
      )}
    </span>
  )
}

function actions(group: HTMLElement) {
  return Array.from(group.querySelectorAll<HTMLButtonElement>('button:enabled'))
}

function TagGroup({
  mode: _,
  options,
  selection = 'multiple',
  value,
  defaultValue = [],
  onChange,
  onClose,
  closable = !!onClose,
  tone,
  maxVisible,
  disabled,
  name,
  form,
  className,
  ...props
}: Group) {
  const flow = useFlow<HTMLSpanElement>(true)
  const [local, set] = useState(defaultValue)
  const [removed, hide] = useState<string[]>([])
  const [expanded, expand] = useState(false)
  const [notice, announce] = useState('')
  const nextFocus = useRef<number | null>(null)
  const all = new Map<string, TagOption>()
  for (const raw of options) {
    const item = typeof raw === 'string' ? { value: raw } : raw
    if (!all.has(item.value) && !removed.includes(item.value)) all.set(item.value, item)
  }
  const items = [...all.values()]
  const max =
    maxVisible !== undefined && Number.isFinite(maxVisible)
      ? Math.max(1, Math.floor(maxVisible))
      : items.length
  const shown = expanded ? items : items.slice(0, max)
  const requested = new Set(value ?? local)
  const selected =
    selection === 'none'
      ? []
      : [...requested].filter((key) => all.has(key)).slice(0, selection === 'single' ? 1 : undefined)
  const hiddenCount = items.length - max
  const hiddenSelected = items.slice(max).filter((item) => selected.includes(item.value)).length
  useLayoutEffect(() => {
    const owner = form ? document.getElementById(form) : flow.current?.closest('form')
    function reset() {
      set(defaultValue)
      hide([])
      expand(false)
      announce('')
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [form, defaultValue])
  useLayoutEffect(() => {
    const root = flow.current
    if (!root || nextFocus.current === null) return
    const buttons = actions(root)
    const index = Math.min(nextFocus.current, buttons.length - 1)
    nextFocus.current = null
    ;(buttons[index] ?? root).focus()
  })
  function move(e: KeyboardEvent<HTMLSpanElement>) {
    if (e.altKey || e.metaKey || e.ctrlKey || e.defaultPrevented) return
    const buttons = actions(e.currentTarget)
    const at = buttons.indexOf(e.target as HTMLButtonElement)
    if (at < 0) return
    const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
    let next: number
    switch (e.key) {
      case 'Home':
        next = 0
        break
      case 'End':
        next = buttons.length - 1
        break
      case 'ArrowRight':
      case 'ArrowLeft':
        next = (at + ((e.key === 'ArrowRight') !== rtl ? 1 : -1) + buttons.length) % buttons.length
        break
      default:
        return
    }
    e.preventDefault()
    e.stopPropagation()
    buttons[next].focus()
  }
  function commit(next: string[]) {
    if (value === undefined) set(next)
    onChange?.(next)
  }
  function close(item: TagOption) {
    const root = flow.current!
    const index = actions(root).findIndex((button) =>
      button.closest('.yuani-tag')?.contains(document.activeElement),
    )
    if (index >= 0) nextFocus.current = index
    if (onClose) onClose(item.value)
    else hide([...removed, item.value])
    if (selected.includes(item.value)) commit(selected.filter((v) => v !== item.value))
    announce('已移除 ' + (item.label ?? item.value))
  }
  return (
    <span
      {...props}
      ref={flow}
      className={['yuani-tag-group', className].filter(Boolean).join(' ')}
      role="group"
      tabIndex={-1}
      aria-disabled={disabled || undefined}
      onKeyDown={move}
    >
      {shown.map((item) => (
        <SingleTag
          key={item.value}
          disabled={disabled || item.disabled}
          tone={item.tone ?? tone}
          icon={item.icon}
          closable={item.closable ?? closable}
          onClose={() => close(item)}
          checkable={selection !== 'none'}
          checked={selected.includes(item.value)}
          onChange={(active) =>
            commit(
              active
                ? selection === 'single'
                  ? [item.value]
                  : [...selected, item.value]
                : selected.filter((v) => v !== item.value),
            )
          }
        >
          {item.label ?? item.value}
        </SingleTag>
      ))}
      {hiddenCount > 0 && (
        <button
          type="button"
          className="yuani-tag-more"
          aria-expanded={expanded}
          disabled={disabled}
          aria-label={
            expanded
              ? '收起标签'
              : '展开另外 ' + hiddenCount + ' 个标签，已选 ' + hiddenSelected + ' 个'
          }
          onClick={() => expand(!expanded)}
        >
          {expanded ? '收起' : '+' + hiddenCount}
          {!expanded && hiddenSelected > 0 && <span>已选 {hiddenSelected}</span>}
          <ChevronDown size={14} aria-hidden />
        </button>
      )}
      {!items.length && <span className="yuani-tag-empty">暂无标签</span>}
      <span role="status" className="yuani-tag-sr">
        {notice}
      </span>
      {name &&
        selected.map((key) => (
          <input
            type="hidden"
            key={'tag-value-' + key}
            value={key}
            name={name}
            form={form}
            disabled={disabled || all.get(key)?.disabled}
          />
        ))}
    </span>
  )
}
