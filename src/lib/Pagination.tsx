import { useYuaniLocale } from './localeContext.ts'
import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Ellipsis } from 'lucide-react'

export type PaginationProps = Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'children'> & {
  total: number
  pageSize?: number
  page?: number
  defaultPage?: number
  onChange?: (page: number) => void
  compact?: boolean
  disabled?: boolean
}

function pageRange(page: number, count: number): (number | 'back' | 'forward')[] {
  if (count <= 7) return Array.from({ length: count }, (_, i) => i + 1)
  if (page <= 4) return [1, 2, 3, 4, 5, 'forward', count]
  if (page >= count - 3) return [1, 'back', count - 4, count - 3, count - 2, count - 1, count]
  return [1, 'back', page - 1, page, page + 1, 'forward', count]
}

function integer(value: number) {
  return Number.isFinite(value) ? Math.max(1, Math.trunc(value)) : 1
}

export function Pagination({
  total,
  pageSize = 10,
  page,
  defaultPage = 1,
  onChange,
  compact,
  disabled = false,
  className,
  'aria-label': label,
  ...props
}: PaginationProps) {
  const { t } = useYuaniLocale()
  const count = Math.ceil(integer(total) / integer(pageSize))
  const [local, setLocal] = useState(defaultPage)
  const current = Math.min(count, integer(page ?? local))
  const pages = pageRange(current, count)
  const controls = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<number>(0)

  useLayoutEffect(() => {
    if (page === undefined && local !== current) setLocal(current)
    if (pendingFocus.current === current && !disabled) {
      const list = controls.current!
      const selected = list.querySelector<HTMLButtonElement>('[aria-current="page"]')!
      const target = selected.offsetWidth ? selected : list.querySelector<HTMLElement>('[role="status"]')!
      target.focus({ preventScroll: true })
    }
    pendingFocus.current = 0
  }, [page, local, current, disabled])

  function go(next: number, focus = true) {
    const target = Math.min(count, Math.max(1, next))
    if (target === current || disabled) return
    pendingFocus.current = focus ? target : 0
    if (page === undefined) setLocal(target)
    onChange?.(target)
  }

  function navigate(e: KeyboardEvent<HTMLDivElement>) {
    if (disabled || e.altKey || e.ctrlKey || e.metaKey) return
    let target
    switch (e.key) {
      case 'Home':
        target = 1
        break
      case 'End':
        target = count
        break
      case 'ArrowRight':
      case 'ArrowLeft': {
        const rtl = getComputedStyle(e.currentTarget).direction === 'rtl'
        target = current + ((e.key === 'ArrowRight') !== rtl ? 1 : -1)
        break
      }
      default:
        return
    }
    e.preventDefault()
    go(target)
  }

  return (
    <div
      {...props}
      className={['yuani-pagination', className].filter(Boolean).join(' ')}
      role="navigation"
      aria-label={label ?? t('分页')}
      data-compact={compact || count > 9999 || undefined}
      data-wide={count > 999 || undefined}
      aria-disabled={disabled || undefined}
    >
      <div className="yuani-pagination-controls" ref={controls} onKeyDown={navigate}>
        <button
          type="button"
          aria-label={t('上一页')}
          disabled={disabled || current === 1}
          onClick={() => go(current - 1, current === 2)}
        >
          <ChevronLeft size={17} aria-hidden />
        </button>
        <div
          className="yuani-pagination-pages"
          style={{ '--yuani-page-slot': pages.indexOf(current) } as CSSProperties}
        >
          {pages.map((item) => {
            if (typeof item === 'number')
              return (
                <button
                  key={item}
                  type="button"
                  aria-label={t('第 {page} 页', { page: item })}
                  aria-current={item === current ? 'page' : undefined}
                  disabled={disabled}
                  onClick={() => go(item)}
                >
                  {item}
                </button>
              )
            const backward = item === 'back'
            const Icon = backward ? ChevronsLeft : ChevronsRight
            const jump = Math.min(5, backward ? current - 1 : count - current)
            return (
              <button
                key={item}
                type="button"
                className="yuani-page-jump"
                disabled={disabled}
                aria-label={t(backward ? '向前 {count} 页' : '向后 {count} 页', { count: jump })}
                onClick={() => go(current + (backward ? -jump : jump))}
              >
                <Ellipsis size={16} aria-hidden />
                <Icon size={16} aria-hidden />
              </button>
            )
          })}
        </div>
        <span className="yuani-page-status" role="status" aria-atomic="true" tabIndex={-1}>
          <strong key={current}>{current}</strong> / {count}
        </span>
        <button
          type="button"
          aria-label={t('下一页')}
          disabled={disabled || current === count}
          onClick={() => go(current + 1, current + 1 === count)}
        >
          <ChevronRight size={17} aria-hidden />
        </button>
      </div>
    </div>
  )
}
