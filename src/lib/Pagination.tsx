import { useYuaniLocale } from './localeContext.ts'
import {
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type KeyboardEvent,
} from 'react'
import { ArrowRight, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight, Ellipsis } from 'lucide-react'

export type PaginationProps = Omit<ComponentPropsWithRef<'div'>, 'onChange' | 'children'> & {
  total: number
  pageSize?: number
  defaultPageSize?: number
  pageSizeOptions?: readonly number[]
  onPageSizeChange?: (size: number, page: number) => void
  showTotal?: boolean
  showQuickJumper?: boolean
  hideOnSinglePage?: boolean
  size?: 'small' | 'medium' | 'large'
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
  return Number.isFinite(value) ? Math.min(Number.MAX_SAFE_INTEGER, Math.max(1, Math.trunc(value))) : 1
}

export function Pagination({
  total,
  pageSize,
  defaultPageSize = 10,
  pageSizeOptions,
  onPageSizeChange,
  showTotal,
  showQuickJumper,
  hideOnSinglePage,
  size = 'medium',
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
  const records = Number.isFinite(total) && total >= 1 ? integer(total) : 0
  const [localSize, setLocalSize] = useState(defaultPageSize)
  const limit = integer(pageSize ?? localSize)
  const sizes = (pageSizeOptions ?? []).filter(n => Number.isSafeInteger(n) && n > 0)
  const options = sizes.length ? [...new Set([...sizes, limit])].sort((a, b) => a - b) : []
  const count = Math.max(1, Math.ceil(records / limit))
  const [local, setLocal] = useState(defaultPage)
  const [draft, setDraft] = useState('')
  const current = Math.min(count, integer(page ?? local))
  const pages = pageRange(current, count)
  const controls = useRef<HTMLDivElement>(null)
  const pendingFocus = useRef<number>(0)
  const hidden = hideOnSinglePage && count <= 1

  useLayoutEffect(() => {
    if (page === undefined && local !== current) setLocal(current)
    setDraft('')
    if (pendingFocus.current === current && !disabled && controls.current) {
      const list = controls.current
      const selected = list.querySelector<HTMLButtonElement>('[aria-current="page"]')!
      const target = selected.offsetWidth ? selected : list.querySelector<HTMLElement>('[role="status"]')!
      target.focus({ preventScroll: true })
    }
    pendingFocus.current = 0
  }, [page, local, current, disabled, count, limit, showQuickJumper, hidden])

  if (hidden) return null

  function resize(next: number) {
    if (next === limit || disabled) return
    // Keep the first visible record in the new range, including on a partial last page.
    const target = Math.floor(((current - 1) * limit) / next) + 1
    if (pageSize === undefined) setLocalSize(next)
    if (page === undefined) setLocal(target)
    onPageSizeChange?.(next, target)
    if (target !== current) onChange?.(target)
  }

  function jumpToPage() {
    if (disabled || !draft) return
    setDraft('')
    go(Number(draft), false)
  }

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
      data-size={size}
      aria-disabled={disabled || undefined}
    >
      {showTotal && (
        <span className="yuani-page-total">
          {t('{start}–{end}，共 {total} 条', {
            start: records ? (current - 1) * limit + 1 : 0, end: Math.min(current * limit, records), total: records,
          })}
        </span>
      )}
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
      {options.length > 0 && (
        <div className="yuani-page-sizes" role="group" aria-label={t('每页条数')}>
          <span>{t('每页')}</span>
          {options.map(option => (
            <button type="button" key={option} disabled={disabled} aria-pressed={option === limit}
              aria-label={t('每页 {count} 条', { count: option })} onClick={() => resize(option)}>
              {option}
            </button>
          ))}
        </div>
      )}
      {showQuickJumper && (
        <div className="yuani-page-editor">
          <input
            type="text"
            inputMode="numeric"
            aria-label={t('跳转到页码')}
            placeholder={String(current)}
            maxLength={16}
            disabled={disabled || count < 2}
            value={draft}
            onChange={event => {
              const digits = event.currentTarget.value.replace(/[^0-9]/g, '')
              event.currentTarget.value = digits
              setDraft(digits)
            }}
            onKeyDown={event => {
              if (event.nativeEvent?.isComposing) return
              if (event.key === 'Enter') {
                event.preventDefault()
                jumpToPage()
              } else if (event.key === 'Escape' && draft) {
                event.preventDefault()
                event.stopPropagation()
                setDraft('')
              }
            }}
          />
          <button type="button" aria-label={t('跳到指定页')} disabled={disabled || count < 2 || !draft} onClick={jumpToPage}>
            <ArrowRight size={15} aria-hidden />
          </button>
        </div>
      )}
    </div>
  )
}
