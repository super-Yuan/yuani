import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from 'react'
import { Eye, EyeOff, ArrowBigUpDash } from 'lucide-react'

export type PasswordInputProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'children'> & {
  revealable?: boolean
  visible?: boolean
  defaultVisible?: boolean
  onVisibleChange?: (visible: boolean) => void
  capsLockHint?: boolean
}

export function PasswordInput({
  revealable = true,
  visible,
  defaultVisible = false,
  onVisibleChange,
  capsLockHint = true,
  ref,
  className,
  style,
  id,
  form,
  disabled,
  onKeyDown,
  onKeyUp,
  onBlur,
  'aria-describedby': description,
  ...props
}: PasswordInputProps) {
  const uid = useId()
  const input = useRef<HTMLInputElement>(null)
  const [local, reveal] = useState(defaultVisible)
  const [caps, warn] = useState(false)
  const shown = revealable && (visible ?? local)
  const hint = caps && capsLockHint && !disabled && !props.readOnly
  const selection = useRef<[number, number, 'forward' | 'backward' | 'none'] | null>(null)
  useImperativeHandle(ref, () => input.current!, [])

  useLayoutEffect(() => {
    const parent = input.current!.form
    function reset() {
      reveal(defaultVisible)
      warn(false)
    }
    parent?.addEventListener('reset', reset)
    return () => parent?.removeEventListener('reset', reset)
  }, [form, defaultVisible])
  useLayoutEffect(() => {
    if (selection.current) input.current!.setSelectionRange(...selection.current)
    selection.current = null
  }, [shown])

  const Icon = shown ? EyeOff : Eye
  return (
    <span className={['yuani-password', className].filter(Boolean).join(' ')} style={style}>
      <span className="yuani-password-field">
        <input
          spellCheck={false}
          autoCapitalize="none"
          autoCorrect="off"
          {...props}
          className="yuani-input"
          type={shown ? 'text' : 'password'}
          id={id ?? uid}
          ref={input}
          form={form}
          disabled={disabled}
          aria-describedby={
            [description, hint ? uid + '-caps' : undefined].filter(Boolean).join(' ') || undefined
          }
          onKeyDown={(e) => {
            warn(e.getModifierState('CapsLock'))
            onKeyDown?.(e)
          }}
          onKeyUp={(e) => {
            warn(e.getModifierState('CapsLock'))
            onKeyUp?.(e)
          }}
          onBlur={(e) => {
            warn(false)
            onBlur?.(e)
          }}
        />
        {revealable && (
          <button
            type="button"
            form={form}
            disabled={disabled}
            aria-label={shown ? '隐藏密码' : '显示密码'}
            aria-controls={id ?? uid}
            onMouseDown={(e) => e.preventDefault()}
            onClick={(e) => {
              const field = input.current!
              selection.current = [
                field.selectionStart ?? 0,
                field.selectionEnd ?? 0,
                field.selectionDirection ?? 'none',
              ]
              if (e.detail > 0) field.focus({ preventScroll: true })
              if (visible === undefined) reveal(!shown)
              onVisibleChange?.(!shown)
            }}
          >
            <Icon size={17} key={String(shown)} aria-hidden />
          </button>
        )}
      </span>
      {hint && (
        <span role="status" id={uid + '-caps'} className="yuani-password-caps">
          <ArrowBigUpDash size={15} aria-hidden />
          大写锁定已开启
        </span>
      )}
    </span>
  )
}
