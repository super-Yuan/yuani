import {
  useImperativeHandle, useLayoutEffect, useRef, useState,
  type ComponentPropsWithRef, type ReactNode, type CSSProperties,
} from 'react'

export type RadioProps = Omit<ComponentPropsWithRef<'input'>, 'children' | 'type' | 'size'> & {
  size?: 'small' | 'medium' | 'large' | number
}
type SwitchValue = string | number | boolean
export type SwitchProps = Omit<ComponentPropsWithRef<'input'>, 'children' | 'type' | 'role' | 'size' | 'width'> & {
  size?: 'small' | 'medium' | 'large'
  width?: number
  checkedText?: string
  uncheckedText?: string
  checkedIcon?: ReactNode
  uncheckedIcon?: ReactNode
  checkedColor?: string
  uncheckedColor?: string
  checkedValue?: SwitchValue
  uncheckedValue?: SwitchValue
  loading?: boolean
  beforeChange?: (checked: boolean) => boolean | Promise<boolean>
  onValueChange?: (value: SwitchValue, checked: boolean) => void
  onChangeError?: (error: unknown) => void
}

export function Switch({
  className, style, size = 'medium', width, checkedColor, uncheckedColor, checkedText, uncheckedText,
  checkedIcon, uncheckedIcon, loading, readOnly, disabled, checked, defaultChecked, checkedValue,
  uncheckedValue, value, beforeChange, onChange, onClick, onValueChange, onChangeError, ref, ...props
}: SwitchProps) {
  const [local, setLocal] = useState(!!defaultChecked)
  const [pending, setPending] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  const request = useRef<Promise<boolean> | null>(null)
  const controlled = useRef(checked)
  const replay = useRef(false)
  const cancelled = useRef(false)
  const active = checked ?? local
  const busy = !!loading || pending
  const mapped = checkedValue !== undefined || uncheckedValue !== undefined
  const decorated = !!(checkedText || uncheckedText || checkedIcon || uncheckedIcon)
  const on = checkedValue ?? true
  const off = uncheckedValue ?? false
  const vars = {
    '--ys-on': checkedColor,
    '--ys-off': uncheckedColor ?? (uncheckedText ? 'var(--yuani-muted)' : undefined),
    '--ys-width': width && width > 0 ? width + 'px' : undefined,
  } as CSSProperties

  useImperativeHandle(ref, () => input.current!, [decorated])
  useLayoutEffect(() => { controlled.current = checked }, [checked])
  // A stale approval may not change a newly controlled, disabled or reset field.
  useLayoutEffect(() => {
    const node = input.current!
    const form = node.form
    setPending(false)
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || input.current !== node) return
        request.current = null
        setPending(false)
        setLocal(!!defaultChecked)
        node.checked = controlled.current ?? !!defaultChecked
      })
    }
    form?.addEventListener('reset', reset)
    return () => {
      request.current = null
      form?.removeEventListener('reset', reset)
    }
  }, [props.form, checked, defaultChecked, disabled, readOnly, loading, decorated])

  function approve(next: boolean, node: HTMLInputElement) {
    if (!beforeChange) return true
    try {
      const result = beforeChange(next)
      if (typeof result === 'boolean') return result
      const task = Promise.resolve(result)
      request.current = task
      setPending(true)
      task.then(
        accepted => {
          if (request.current !== task) return
          request.current = null
          setPending(false)
          if (accepted !== true || input.current !== node || node.checked === next) return
          // Dispatch a real input change after approval. Never retain a pooled event.
          replay.current = true
          try { node.click() } finally { replay.current = false }
        },
        error => {
          if (request.current !== task) return
          request.current = null
          setPending(false)
          onChangeError?.(error)
        },
      )
    } catch (error) {
      onChangeError?.(error)
    }
    return false
  }

  const control = (
    <input
      {...props}
      ref={input}
      type="checkbox"
      role="switch"
      checked={active}
      disabled={disabled}
      readOnly={readOnly}
      value={mapped ? String(on) : value}
      className={className ? 'yuani-switch ' + className : 'yuani-switch'}
      data-size={size}
      aria-readonly={readOnly || props['aria-readonly']}
      aria-busy={busy || props['aria-busy']}
      aria-disabled={busy || disabled || props['aria-disabled']}
      style={decorated ? style : { ...vars, ...style }}
      onClick={event => {
        cancelled.current = false
        if (replay.current) return
        const locked = disabled || readOnly || loading || request.current !== null
        if (!locked) onClick?.(event)
        if (locked || event.defaultPrevented || !approve(event.currentTarget.checked, event.currentTarget)) {
          cancelled.current = true
          event.preventDefault()
        }
      }}
      onChange={event => {
        if (cancelled.current || disabled || readOnly || loading || request.current) return
        const node = event.currentTarget
        const next = node.checked
        if (checked === undefined) setLocal(next)
        onChange?.(event)
        onValueChange?.(next ? on : off, next)
        // If the owner declined the change, also restore the native Vue input.
        if (checked !== undefined) queueMicrotask(() => {
          if (input.current === node && controlled.current !== undefined) node.checked = controlled.current
        })
      }}
    />
  )
  const field = decorated ? (
    <span className="yuani-switch-wrap" style={vars} dir={props.dir} data-size={size} hidden={props.hidden}>
      {control}
      <span className="yuani-switch-art" aria-hidden="true">
        {checkedText && <span className="yuani-switch-on">{checkedText}</span>}
        {uncheckedText && <span className="yuani-switch-off">{uncheckedText}</span>}
        <span className="yuani-switch-thumb">{!busy && (active ? checkedIcon : uncheckedIcon)}</span>
      </span>
    </span>
  ) : control
  return mapped && props.name ? (
    <>
      {field}
      <input type="hidden" form={props.form} name={props.name} value={String(off)} disabled={disabled || active} />
    </>
  ) : field
}

// A native radio activation also unchecks its peers, even when the owner
// declines the change. Restore the committed group once both renderers flush.
const committed = new WeakMap<HTMLInputElement, boolean>()
function restoreChoice(node: HTMLInputElement) {
  const current = committed.get(node)
  if (current === undefined || node.checked === current) return
  node.checked = current
  if (node.type !== 'radio' || !node.name || current) return
  const root = node.getRootNode() as Document | ShadowRoot
  for (const peer of root.querySelectorAll<HTMLInputElement>('input[type="radio"]')) {
    if (peer.name === node.name && peer.form === node.form && committed.get(peer)) {
      peer.checked = true
      break
    }
  }
}

export function ChoiceField({
  kind, indeterminate, size, color, className, style, ref, onChange, onClick, onKeyDown, ...props
}: RadioProps & { kind: 'radio' | 'checkbox'; indeterminate?: boolean }) {
  const input = useRef<HTMLInputElement>(null)
  const partial = useRef(indeterminate)
  const cancelled = useRef(false)
  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    const node = input.current!
    if (props.checked !== undefined) committed.set(node, props.checked)
    else committed.delete(node)
    if (indeterminate !== undefined || partial.current !== undefined) node.indeterminate = !!indeterminate
    partial.current = indeterminate
  })
  useLayoutEffect(() => {
    const node = input.current!
    const form = node.form
    function reset(event: Event) {
      queueMicrotask(() => {
        if (event.defaultPrevented || node !== input.current) return
        restoreChoice(node)
        if (partial.current !== undefined) node.indeterminate = partial.current
      })
    }
    form?.addEventListener('reset', reset)
    return () => form?.removeEventListener('reset', reset)
  }, [props.form])
  return (
    <input
      {...props}
      ref={input}
      type={kind}
      className={['yuani-' + kind, className].filter(Boolean).join(' ')}
      size={typeof size === 'number' ? size : undefined}
      data-size={typeof size === 'string' ? size : undefined}
      style={color ? { '--yuani-choice-color': color, ...style } as CSSProperties : style}
      aria-checked={indeterminate ? 'mixed' : props['aria-checked']}
      aria-readonly={props.readOnly || props['aria-readonly']}
      onKeyDown={event => {
        if (props.readOnly && (event.key === ' ' || (kind === 'radio' && event.key.startsWith('Arrow')))) {
          event.preventDefault()
        }
        onKeyDown?.(event)
      }}
      onClick={event => {
        if (props.readOnly) event.preventDefault()
        else onClick?.(event)
        cancelled.current = event.defaultPrevented
      }}
      onChange={event => {
        if (props.readOnly || cancelled.current) return
        const node = event.currentTarget
        onChange?.(event)
        if (props.checked !== undefined || indeterminate) queueMicrotask(() => {
          if (node !== input.current) return
          restoreChoice(node)
          if (partial.current !== undefined) node.indeterminate = partial.current
        })
      }}
    />
  )
}

export function Radio(props: RadioProps) {
  return <ChoiceField {...props} kind="radio" />
}
