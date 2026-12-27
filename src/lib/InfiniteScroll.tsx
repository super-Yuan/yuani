import { useCallback, useEffect, useImperativeHandle, useRef, useState, type ReactNode } from 'react'
import { ArrowDown, RotateCw } from 'lucide-react'
import { Scrollbar, type ScrollbarProps } from './Scrollbar.tsx'
import { Button } from './Elements.tsx'
import { Spinner } from './Spinner.tsx'

export type InfiniteScrollProps = Omit<ScrollbarProps, 'axis' | 'height'> & {
  hasMore: boolean
  /** Resolve after appending data. Reject to present a retry button. */
  onLoadMore: () => Promise<void> | void
  height?: number
  threshold?: number
  auto?: boolean
  endMessage?: ReactNode
}

export function InfiniteScroll({
  children,
  hasMore,
  onLoadMore,
  auto = true,
  height = 240,
  threshold = 48,
  endMessage = '没有更多了',
  ref,
  className,
  style,
  hidden,
  'aria-label': label,
  'aria-labelledby': by,
  ...props
}: InfiniteScrollProps) {
  const view = useRef<HTMLDivElement>(null)
  useImperativeHandle(ref, () => view.current!, [])
  const extent = Number.isFinite(height) && height >= 1 ? height : 240
  const distance = Number.isFinite(threshold) ? Math.max(0, threshold) : 48
  const [phase, change] = useState<'idle' | 'loading' | 'error'>('idle')
  const busy = useRef(false)
  const requested = useRef(-1)
  const load = useCallback(async () => {
    if (!hasMore || busy.current || !view.current) return
    requested.current = view.current.firstElementChild!.scrollHeight
    busy.current = true
    change('loading')
    try {
      await onLoadMore()
      change('idle')
    } catch {
      change('error')
    } finally {
      busy.current = false
    }
  }, [hasMore, onLoadMore])

  useEffect(() => {
    if (!hasMore) {
      requested.current = -1
      return
    }
    if (!auto || phase !== 'idle') return
    const el = view.current!
    const content = el.firstElementChild!
    function check() {
      if (!el.clientHeight || busy.current) return
      const remaining = el.scrollHeight - el.clientHeight - el.scrollTop
      // A short response or a no-op must not cause a load loop. Re-arm when
      // the list grows or the reader leaves the threshold and comes back.
      if (remaining > distance) requested.current = -1
      else if (requested.current !== content.scrollHeight) void load()
    }
    const observer = new ResizeObserver(check)
    observer.observe(el)
    observer.observe(content)
    el.addEventListener('scroll', check, { passive: true })
    check()
    return () => {
      el.removeEventListener('scroll', check)
      observer.disconnect()
    }
  }, [load, auto, phase, distance, hasMore])

  const loading = phase === 'loading',
    failed = phase === 'error'
  return (
    <div
      className={['yuani-infinite-scroll', className].filter(Boolean).join(' ')}
      style={style}
      hidden={hidden}
    >
      <Scrollbar
        {...props}
        height={extent}
        ref={view}
        aria-label={label ?? (by ? undefined : '无限滚动')}
        aria-labelledby={by}
        aria-busy={loading || undefined}
      >
        {children}
      </Scrollbar>
      <div className="yuani-infinite-footer">
        {!hasMore ? (
          <span role="status">{endMessage}</span>
        ) : (
          <>
            {failed && <span role="alert">加载失败</span>}
            <Button variant="secondary" onClick={load} aria-disabled={loading || undefined}>
              {loading ? (
                <Spinner variant="dots" size={16} label="加载中" />
              ) : failed ? (
                <>
                  <RotateCw size={15} aria-hidden />
                  重试
                </>
              ) : (
                <>
                  <ArrowDown size={15} aria-hidden />
                  加载更多
                </>
              )}
            </Button>
          </>
        )}
      </div>
    </div>
  )
}
