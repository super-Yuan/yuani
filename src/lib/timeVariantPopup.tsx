import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type ReactNode,
} from 'react'
import { ChevronDown, Clock3, Timer } from 'lucide-react'
import { anchorPopover } from './popover.ts'
import type { TimePickerProps } from './TimePicker.tsx'

export type VariantField = Omit<
  TimePickerProps,
  'min' | 'max' | 'minuteStep' | 'value' | 'defaultValue' | 'onChange' | 'clearable'
>

type PopupProps = VariantField & {
  kind: 'duration' | 'slots'
  text: string
  invalid: boolean
  submission?: string | number
  reset: () => void
  prepare: () => void
  renderPanel: (close: () => void) => ReactNode
}

// Keep the same native button and top-layer positioning as the clock picker.
// Mount the editor on first use and retain it for the exit transition.
export function TimeVariantPopup({
  kind,
  text,
  submission,
  invalid,
  reset,
  prepare,
  renderPanel,
  id,
  name,
  form,
  ref,
  disabled,
  placeholder,
  className,
  style,
  'aria-invalid': ariaInvalid,
  'aria-describedby': description,
  ...label
}: PopupProps) {
  const uid = useId()
  const trigger = useRef<HTMLButtonElement>(null)
  const panel = useRef<HTMLSpanElement>(null)
  const restoreValue = useRef(reset)
  const [visible, setVisible] = useState<boolean>()
  const open = !!visible && !disabled
  const duration = kind === 'duration'
  useImperativeHandle(ref, () => trigger.current!, [])
  useLayoutEffect(() => {
    restoreValue.current = reset
  }, [reset])
  useLayoutEffect(() => {
    const owner = trigger.current!.form
    function restore() {
      setVisible(false)
      restoreValue.current()
    }
    owner?.addEventListener('reset', restore)
    return () => owner?.removeEventListener('reset', restore)
  }, [form])
  useLayoutEffect(() => {
    const popup = panel.current!
    if (!open) {
      if (popup.hidePopover && popup.matches(':popover-open')) popup.hidePopover()
      if (visible) setVisible(false)
      return
    }
    popup.style.removeProperty('max-height')
    popup.scrollTop = 0
    const detach = anchorPopover(trigger.current!, popup, () => setVisible(false), {
      width: duration ? 336 : 368,
      maxHeight: 408,
      minHeight: duration ? 372 : 275,
    })
    const stop = popup.querySelector<HTMLElement>('[data-start]')
    stop?.focus({ preventScroll: true })
    if (stop instanceof HTMLInputElement) stop.select()
    if (stop && !duration) stop.scrollIntoView({ block: 'nearest' })
    return detach
  }, [open, duration])

  function show() {
    prepare()
    setVisible(true)
  }
  function close() {
    setVisible(false)
    trigger.current?.focus({ preventScroll: true })
  }
  function keydown(event: KeyboardEvent<HTMLSpanElement>) {
    if (open && event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      close()
    }
  }

  return (
    <span
      className={['yuani-select', 'yuani-time', 'yuani-time-' + kind, className]
        .filter(Boolean)
        .join(' ')}
      style={style}
      onKeyDown={keydown}
    >
      <button
        {...label}
        type="button"
        className="yuani-select-trigger"
        id={id}
        form={form}
        ref={trigger}
        disabled={disabled}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-controls={uid}
        aria-invalid={invalid || ariaInvalid}
        aria-describedby={[description, uid + '-value'].filter(Boolean).join(' ')}
        onClick={() => (open ? close() : show())}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault()
            event.stopPropagation()
            if (!open) show()
          }
        }}
      >
        {duration ? <Timer size={16} aria-hidden /> : <Clock3 size={16} aria-hidden />}
        <span
          className="yuani-select-value"
          data-empty={!text || undefined}
          id={uid + '-value'}
          key={text}
        >
          {text || placeholder}
        </span>
        <ChevronDown size={16} className="yuani-select-arrow" aria-hidden />
      </button>
      {name && submission != null && (
        <input
          type="hidden"
          name={name}
          form={form}
          value={submission}
          disabled={disabled || invalid}
        />
      )}
      <span
        ref={panel}
        id={uid}
        role="dialog"
        aria-label={duration ? '设置时长' : '选择预约时段'}
        popover="manual"
        inert={!open}
        data-open={open || undefined}
        className={'yuani-select-popup yuani-time-panel yuani-tv-panel yuani-tv-' + kind}
        onClick={(event) => event.stopPropagation()}
      >
        {visible !== undefined && renderPanel(close)}
      </span>
    </span>
  )
}
