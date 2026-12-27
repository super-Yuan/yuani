import { reducedMotion } from './motion.ts'
import { HighlightText, type HighlightTextProps } from './HighlightText.tsx'
import { useEffect, useId, useLayoutEffect, useRef, useState, type HTMLAttributes } from 'react'
import { Check, ChevronDown, Copy } from 'lucide-react'

export type TypographyProps = (BaseTypographyProps & { mode?: 'text' }) | HighlightTextProps
export function Typography(props: TypographyProps) {
  if (props.mode === 'highlight') return <HighlightText {...props} />
  const { mode: _, ...rest } = props
  return <BaseTypography {...rest} />
}
type BaseTypographyProps = HTMLAttributes<HTMLElement> & {
  as?: 'span' | 'div' | 'p' | 'blockquote' | 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6'
  variant?: 'title' | 'subtitle' | 'body' | 'caption'
  tone?: 'default' | 'muted' | 'primary' | 'success' | 'warning' | 'danger'
  strong?: boolean
  mark?: boolean
  lines?: number
  expandable?: boolean
  copyable?: boolean
}

function BaseTypography({
  as,
  variant = 'body',
  tone = 'default',
  strong,
  mark,
  lines,
  expandable,
  copyable,
  children,
  className,
  ...props
}: BaseTypographyProps) {
  const Tag = as ?? ({ title: 'h2', subtitle: 'h3', body: 'p', caption: 'span' } as const)[variant]
  const text = useRef<HTMLSpanElement>(null)
  const id = useId()
  const [expanded, show] = useState(false)
  const [clipped, clip] = useState(false)
  const [result, feedback] = useState<'ok' | 'error'>()
  const limit = lines && Number.isFinite(lines) && lines >= 1 ? Math.floor(lines) : 0
  const open = !!(expandable && expanded && limit)
  const height = useRef(0)
  useLayoutEffect(() => {
    const el = text.current!
    if (height.current) {
      const before = height.current
      height.current = 0
      if (!reducedMotion(el)) {
        const after = el.offsetHeight
        const motion = el.animate?.([{ height: before + 'px' }, { height: after + 'px' }], {
          duration: 300,
          easing: 'cubic-bezier(.2,.8,.2,1)',
        })
        if (motion && !open) {
          // Apply line truncation only after the last line has slid into place.
          const reveal = el.animate([{ webkitLineClamp: 'unset' }, { webkitLineClamp: 'unset' }], {
            duration: 300,
          })
          motion.oncancel = () => reveal.cancel()
        }
      }
    }
    if (!expandable || !limit || open) return
    const measure = () => clip(el.scrollHeight > el.clientHeight + 1)
    measure()
    if (typeof ResizeObserver === 'undefined') return
    const observer = new ResizeObserver(measure)
    observer.observe(el)
    return () => observer.disconnect()
  }, [limit, expandable, open, children])
  useEffect(() => {
    if (!result) return
    const timer = setTimeout(() => feedback(undefined), 1800)
    return () => clearTimeout(timer)
  }, [result])
  async function copy() {
    const el = text.current!
    try {
      await navigator.clipboard.writeText(el.textContent ?? '')
      feedback('ok')
    } catch {
      if (!el.isConnected) return
      const range = document.createRange()
      range.selectNodeContents(el)
      const selection = window.getSelection()
      selection?.removeAllRanges()
      selection?.addRange(range)
      feedback('error')
    }
  }
  return (
    <Tag
      {...props}
      className={['yuani-type', className].filter(Boolean).join(' ')}
      data-variant={variant}
      data-tone={tone}
      data-strong={strong || undefined}
      data-mark={mark || undefined}
    >
      <span
        id={id}
        ref={text}
        className="yuani-type-content"
        data-clamp={limit || undefined}
        style={limit && !open ? { WebkitLineClamp: limit } : undefined}
      >
        {children}
      </span>
      {expandable && !!limit && (clipped || open) && (
        <button
          type="button"
          aria-controls={id}
          aria-expanded={open}
          onClick={() => {
            height.current = text.current!.offsetHeight
            show(!open)
          }}
        >
          {open ? '收起' : '展开'}
          <ChevronDown size={14} aria-hidden />
        </button>
      )}
      {copyable && (
        <button
          type="button"
          aria-label={result === 'ok' ? '已复制' : result === 'error' ? '请手动复制' : '复制文本'}
          onClick={copy}
        >
          {result === 'ok' ? <Check size={15} aria-hidden /> : <Copy size={15} aria-hidden />}
          <span role="status">{result === 'ok' ? '已复制' : result === 'error' ? '请手动复制' : ''}</span>
        </button>
      )}
    </Tag>
  )
}
