import { reducedMotion } from './motion.ts'
import {
  useId,
  useImperativeHandle,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
} from 'react'

export type TextareaProps = Omit<
  ComponentPropsWithRef<'textarea'>,
  'children' | 'value' | 'defaultValue' | 'onChange'
> & {
  value?: string
  defaultValue?: string
  onChange?: (value: string) => void
  autoSize?: boolean
  maxRows?: number
  showCount?: boolean
}

function lines(n: number, fallback: number) {
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback
}

export function Textarea({
  ref,
  value,
  defaultValue = '',
  onChange,
  rows = 3,
  autoSize = false,
  maxRows = 8,
  showCount = false,
  maxLength,
  form,
  className,
  style,
  'aria-describedby': description,
  ...props
}: TextareaProps) {
  const id = useId()
  const input = useRef<HTMLTextAreaElement>(null)
  const [local, edit] = useState(defaultValue)
  const text = value ?? local
  const min = lines(rows, 3)
  const max = Math.max(min, lines(maxRows, 8))
  const limit =
    maxLength !== undefined && Number.isFinite(maxLength) && maxLength >= 0
      ? Math.floor(maxLength)
      : undefined
  const ratio = limit === undefined ? undefined : limit === 0 ? 1 : Math.min(1, text.length / limit)
  useImperativeHandle(ref, () => input.current!, [])
  useLayoutEffect(() => {
    const owner = input.current!.form
    function reset() {
      edit(defaultValue)
    }
    owner?.addEventListener('reset', reset)
    return () => owner?.removeEventListener('reset', reset)
  }, [defaultValue, form])

  // Use the textarea's own line wrapping and metrics, including after a container resize.
  const resize = useRef<() => void>(undefined)
  useLayoutEffect(() => {
    if (!autoSize) return
    const node = input.current!
    let width = 0
    let previous = 0
    let motion: Animation | undefined
    function fit() {
      if (!node.offsetWidth) return
      width = node.offsetWidth
      const from = motion?.playState === 'running' ? node.offsetHeight : previous
      motion?.cancel()
      const css = getComputedStyle(node)
      const line = parseFloat(css.lineHeight)
      const padding = parseFloat(css.paddingTop) + parseFloat(css.paddingBottom)
      const border = parseFloat(css.borderTopWidth) + parseFloat(css.borderBottomWidth)
      const top = node.scrollTop
      node.style.height = 'auto'
      const full = node.scrollHeight
      const height = Math.ceil(Math.min(max * line + padding, Math.max(min * line + padding, full)) + border)
      node.style.height = height + 'px'
      node.scrollTop = top
      if (from && from !== height && !reducedMotion(node)) {
        motion = node.animate?.([{ height: from + 'px' }, { height: height + 'px' }], {
          duration: 180,
          easing: 'cubic-bezier(.2,.8,.2,1)',
        })
      }
      previous = height
    }
    resize.current = fit
    fit()
    // A dialog can reveal a previously zero-width textarea. Do not change its
    // height while ResizeObserver is delivering that element's own size.
    let frame: number | undefined
    const observer = new ResizeObserver(() => {
      if (frame !== undefined || !node.offsetWidth || width === node.offsetWidth) return
      frame = requestAnimationFrame(() => {
        frame = undefined
        if (node.isConnected && width !== node.offsetWidth) fit()
      })
    })
    observer.observe(node)
    document.fonts?.addEventListener('loadingdone', fit)
    return () => {
      resize.current = undefined
      observer.disconnect()
      if (frame !== undefined) cancelAnimationFrame(frame)
      document.fonts?.removeEventListener('loadingdone', fit)
      motion?.cancel()
      node.style.removeProperty('height')
    }
  }, [autoSize, min, max])
  useLayoutEffect(() => {
    resize.current?.()
  }, [text, props.placeholder, props.wrap])

  return (
    <span className={['yuani-textarea', className].filter(Boolean).join(' ')} style={style}>
      <textarea
        {...props}
        ref={input}
        rows={min}
        maxLength={limit}
        form={form}
        className="yuani-input"
        value={text}
        aria-describedby={[description, showCount && id].filter(Boolean).join(' ') || undefined}
        onChange={(e) => {
          const next = e.currentTarget.value
          if (value === undefined) edit(next)
          onChange?.(next)
        }}
      />
      {showCount && (
        <span id={id} className="yuani-textarea-count" data-full={ratio === 1 || undefined}>
          {ratio !== undefined && (
            <svg viewBox="0 0 16 16" width={14} height={14} fill="none" aria-hidden>
              <circle cx={8} cy={8} r={6} strokeWidth="2" stroke="var(--yuani-border)" />
              <circle
                cx={8}
                cy={8}
                r={6}
                strokeWidth="2"
                strokeLinecap="round"
                stroke="currentColor"
                pathLength="100"
                strokeDasharray="100"
                strokeDashoffset={100 - ratio * 100}
                transform="rotate(-90 8 8)"
              />
            </svg>
          )}
          {text.length}
          {limit === undefined ? ' 字' : ' / ' + limit}
        </span>
      )}
    </span>
  )
}
