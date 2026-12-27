import { reducedMotion } from './motion.ts'
import { useState, useMemo, useRef, type CSSProperties } from 'react'
import { ChevronDown, ChevronUp, Search, X } from 'lucide-react'
import { textMatches } from './feedbackModel.ts'
export type HighlightTextProps = {
  mode: 'highlight'
  text: string
  query?: string
  defaultQuery?: string
  onQueryChange?: (query: string) => void
  onMatchSelect?: (index: number, start: number, end: number) => void
  caseSensitive?: boolean
  hideSearch?: boolean
  placeholder?: string
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}
export function HighlightText({
  text,
  query,
  defaultQuery = '',
  onQueryChange,
  onMatchSelect,
  caseSensitive,
  hideSearch,
  placeholder = '查找文字',
  className,
  style,
  'aria-label': label,
}: HighlightTextProps) {
  const [draft, set] = useState(defaultQuery)
  const word = query ?? draft
  const hits = useMemo(() => textMatches(text, word, caseSensitive), [text, word, caseSensitive])
  const [position, setPosition] = useState<{
    hits: typeof hits
    index: number
  }>()
  const at = position?.hits === hits ? position.index : 0
  const body = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  function change(q: string) {
    if (query === undefined) set(q)
    setPosition(undefined)
    if (body.current) body.current.scrollTop = 0
    onQueryChange?.(q)
  }
  function visit(index: number) {
    const n = hits.length
    if (!n) return
    const i = (index + n) % n
    setPosition({ hits, index: i })
    const el = body.current
    const mark = el?.querySelectorAll('mark')[i]
    if (el && mark) {
      const top = mark.offsetTop - (el.clientHeight - mark.offsetHeight) / 2
      el.scrollTo({
        top,
        behavior: reducedMotion(el) ? 'instant' : 'smooth',
      })
    }
    onMatchSelect?.(i, hits[i].start, hits[i].end)
  }
  return (
    <div className={['yfb-find', className].filter(Boolean).join(' ')} style={style}>
      {!hideSearch && (
        <div className="yfb-search">
          <Search size={16} aria-hidden />
          <input
            ref={search}
            value={word}
            placeholder={placeholder}
            aria-label={label ?? placeholder}
            onChange={(e) => change(e.currentTarget.value)}
            onKeyDown={(e) => {
              if (e.nativeEvent?.isComposing) return
              if (e.key === 'Enter') {
                e.preventDefault()
                visit(at + (e.shiftKey ? -1 : 1))
              }
              if (e.key === 'Escape' && word) {
                e.stopPropagation()
                change('')
              }
            }}
          />
          {word && (
            <button
              type="button"
              aria-label="清空查找"
              onClick={() => {
                change('')
                search.current?.focus()
              }}
            >
              <X size={14} aria-hidden />
            </button>
          )}
          <span role="status">
            {hits.length ? at + 1 + ' / ' + hits.length : word.trim() ? '无匹配' : ''}
          </span>
          <button type="button" disabled={!hits.length} aria-label="上一个匹配" onClick={() => visit(at - 1)}>
            <ChevronUp size={16} aria-hidden />
          </button>
          <button type="button" disabled={!hits.length} aria-label="下一个匹配" onClick={() => visit(at + 1)}>
            <ChevronDown size={16} aria-hidden />
          </button>
        </div>
      )}
      <div className="yfb-source" ref={body}>
        {hits.map(({ start, end }, i) => (
          <span key={start}>
            {text.slice(i ? hits[i - 1].end : 0, start)}
            <mark
              data-current={i === at || undefined}
              onClick={hideSearch && !onMatchSelect ? undefined : () => visit(i)}
            >
              {text.slice(start, end)}
            </mark>
          </span>
        ))}
        {text.slice(hits.at(-1)?.end ?? 0)}
      </div>
    </div>
  )
}
