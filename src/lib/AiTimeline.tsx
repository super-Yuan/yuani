import { useMemo, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { ArrowDown, Check, ChevronUp, CornerDownRight, MessagesSquare } from 'lucide-react'
import { Bubble, type BubbleProps } from './AiMessages.tsx'
import { branchPath, searchVersions, versionIndex } from './messageModel.ts'
import { reducedMotion } from './motion.ts'

export type MessageItem = BubbleProps & { id: string; group?: string; branch?: string }
export type MessageListProps = {
  items: readonly MessageItem[]
  virtual?: boolean
  searchable?: boolean
  branch?: string
  branchParents?: Readonly<Record<string,string>>
  positionKey?: string
  onUnreadChange?: (count: number) => void
  onBranchChange?: (branch: string) => void
  height?: number
  follow?: boolean
  selectedId?: string
  defaultSelectedId?: string
  onSelect?: (id: string) => void
  selectLabel?: string
  loading?: boolean
  onLoadMore?: () => void
  emptyText?: string
  className?: string
  style?: CSSProperties
  'aria-label'?: string
}

type Snapshot = {
  first?: string
  offset: number
  last?: string
  content?: string
  status?: string
  selected?: string
  follow: boolean
  branch?: string
  cursor: string
}

function lowerBound(positions: number[], offset: number) {
  let low = 0,
    high = positions.length - 1
  while (high - low > 1) {
    const mid = Math.floor((low + high) / 2)
    if (positions[mid] <= offset) low = mid
    else high = mid
  }
  return low
}

export function MessageList({
  items: messages,
  virtual = false,
  branch,
  branchParents,
  positionKey,
  onUnreadChange,
  onBranchChange,
  searchable,
  height = 360,
  follow = true,
  selectedId,
  defaultSelectedId,
  onSelect,
  selectLabel = '选中消息',
  loading,
  onLoadMore,
  emptyText = '还没有消息',
  className,
  style,
  'aria-label': label = '消息列表',
}: MessageListProps) {
  const viewport = useRef<HTMLDivElement>(null)
  const stack = useRef<HTMLOListElement>(null)
  const previous = useRef<Snapshot | null>(null)
  const pinned = useRef(true)
  const [chosen, choose] = useState(defaultSelectedId)
  const [away, markAway] = useState(false)
  const [unread, updateUnread] = useState(0)
  const [versions, selectVersions] = useState(new Map<string,number>())
  const positionsByBranch = useRef(new Map<string,number>())
  const notify = useRef(onUnreadChange)
  notify.current = onUnreadChange
  useLayoutEffect(() => { notify.current?.(unread) }, [unread])
  const selected = selectedId ?? chosen
  const [localBranch, chooseBranch] = useState('')
  const choices = useMemo(
    () => Array.from(new Set(messages.map((item) => item.branch).filter((s): s is string => !!s))),
    [messages],
  )
  const selectedBranch = selectedId && messages.find((item) => item.id === selectedId)?.branch
  const current = branch ?? (choices.includes(localBranch) ? localBranch : selectedBranch || choices[0])
  const paths = useMemo(() => {
    if (!branchParents) return choices.map(name=>[name])
    const order = new Map<string,string[]>()
    for (const name of choices) {
      const path = branchPath(name,branchParents).filter(at=>choices.includes(at))
      for(let i=0;i<path.length;i++) if (!order.has(path[i])) order.set(path[i], path.slice(0,i+1))
    }
    const positions = new Map([...order.keys()].map((name,index)=>[name,index]))
    return [...order.values()].sort((a,b)=>{
      for(let i=0;i<Math.min(a.length,b.length);i++) {
        if(a[i]!==b[i]) return positions.get(a[i])! - positions.get(b[i])!
      }
      return a.length-b.length
    })
  }, [choices, branchParents])
  const items = useMemo(() => {
    if (!choices.length) return messages
    const lineage = new Set(branchPath(current, branchParents))
    return messages.filter(item => !item.branch || lineage.has(item.branch))
  }, [messages, choices, current, branchParents])
  const scrollKey = JSON.stringify(['yuani.timeline',positionKey,current])
  const [query, find] = useState('')
  const [located, locate] = useState('')
  const matches = useMemo(() => searchVersions(items,query,versions), [items, query, versions])
  const [matchVersion, matchAt] = useState<number>()
  const hit = matches.findIndex(item => item.id===located && item.version===matchVersion)
  function changeVersion(item:MessageItem, version:number) {
    if (item.version === undefined) selectVersions(prev=>new Map(prev).set(item.id,version))
    item.onVersionChange?.(version)
  }
  function go(direction: number) {
    if (!matches.length) return
    const next =
      matches[
        hit < 0
          ? direction < 0
            ? matches.length - 1
            : 0
          : (hit + matches.length + direction) % matches.length
      ]
    const item = items.find(row=>row.id===next.id)
    if (item && next.version !== undefined &&
      next.version !== versionIndex(item.versions, item.version ?? versions.get(item.id))) {
      changeVersion(item,next.version)
    }
    matchAt(next.version)
    locate(next.id)
    if (selectedId === undefined) choose(next.id)
    onSelect?.(next.id)
  }
  const lastExternal = useRef(selectedId)
  useLayoutEffect(() => {
    if (lastExternal.current !== selectedId && selectedBranch && branch === undefined)
      chooseBranch(selectedBranch)
    lastExternal.current = selectedId
  }, [selectedId, selectedBranch, branch])
  const [scroll, track] = useState(0)
  const heights = useRef(new Map<string, number>())
  const [revision, refresh] = useState(0)
  const limit = Number.isFinite(height) && height > 0 ? height : 360
  const positions = useMemo(() => {
    const result = [0]
    if (virtual)
      for (const item of items) result.push(result[result.length - 1] + (heights.current.get(item.id) ?? 152))
    return result
  }, [virtual, items, revision])
  const start = virtual ? Math.max(0, lowerBound(positions, scroll) - 4) : 0
  const end = virtual ? Math.min(items.length, lowerBound(positions, scroll + limit) + 5) : items.length
  const shift = virtual ? positions[start] : 0
  const trailing = virtual ? positions[items.length] - positions[end] : 0
  const anchor = useRef<{ id: string; delta: number } | undefined>(undefined)
  const lastHeights = useRef(0)
  useLayoutEffect(() => {
    if (!virtual || !stack.current || !viewport.current) return
    const list = stack.current
    const view = viewport.current
    function resize() {
      const gap = parseFloat(getComputedStyle(list).rowGap) || 0
      let changed = false
      const first = Math.max(0, lowerBound(positions, view.scrollTop))
      for (const child of Array.from(list.children)) {
        const i = Number((child as HTMLElement).dataset.position)
        const item = items[i]
        if (!item) continue
        const size = child.getBoundingClientRect().height + gap
        if (size > gap && heights.current.get(item.id) !== size) {
          heights.current.set(item.id, size)
          changed = true
        }
      }
      if (changed) {
        if (items[first]) anchor.current = { id: items[first].id, delta: view.scrollTop - positions[first] }
        refresh((n) => n + 1)
      }
    }
    resize()
    if (typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(resize)
    for (const child of Array.from(list.children)) watch.observe(child)
    return () => watch.disconnect()
  }, [start, end, virtual, items, positions])
  function measure() {
    const view = viewport.current
    if (!view) return
    if (virtual) track(Math.max(0, view.scrollTop - (stack.current?.offsetTop ?? 0)))
    const bottom = view.scrollHeight - view.scrollTop - view.clientHeight < 16
    pinned.current = bottom
    markAway(!bottom)
    if (bottom) updateUnread(0)
    if (previous.current?.branch === scrollKey) {
      positionsByBranch.current.set(scrollKey,view.scrollTop)
      if (positionKey) {
        try { sessionStorage.setItem(scrollKey, String(view.scrollTop)) } catch { /* Session storage may be unavailable. */ }
      }
    }
  }

  useLayoutEffect(() => {
    const view = viewport.current
    const list = stack.current
    if (!view || !list) return
    const old = previous.current
    const before = old?.branch === scrollKey ? old : null
    let savedTop: number | undefined
    if (!before) {
      updateUnread(0)
      savedTop = positionsByBranch.current.get(scrollKey)
      if (positionKey && savedTop === undefined) {
        try {
          const raw = sessionStorage.getItem(scrollKey)
          if (raw !== null && Number.isFinite(Number(raw))) savedTop = Math.max(0,Number(raw))
        } catch { /* Fall back to the in-memory scroll position. */ }
      }
      pinned.current = true
    }
    const first = items[0]?.id
    const tail = items[items.length - 1]
    const active = selected === undefined ? -1 : items.findIndex((item) => item.id === selected)
    const cursor = JSON.stringify([located,matchVersion])
    const moving = before?.selected !== selected || (!!located && located === selected && cursor !== before?.cursor)
    const row = list.children[active] as HTMLElement | undefined
    const oldIndex =
      before?.first !== undefined && before.first !== first
        ? items.findIndex((item) => item.id === before.first)
        : -1
    const changed =
      tail && (before?.last !== tail.id || before?.content !== tail.content || before?.status !== tail.status)
    if (savedTop !== undefined && (active < 0 || old?.selected === selected)) {
      view.scrollTop = savedTop
    } else if (virtual) {
      const modified = lastHeights.current !== revision
      const saved = anchor.current
      const target = saved && modified ? items.findIndex((item) => item.id === saved.id) : -1
      if (active >= 0 && moving) {
        view.scrollTop = list.offsetTop + positions[active]
        pinned.current = false
      } else if (before && oldIndex > 0) {
        view.scrollTop += list.offsetTop + positions[oldIndex] - before.offset
      } else if (follow && (pinned.current || !before?.follow)) {
        view.scrollTop = view.scrollHeight
      } else if (modified && target >= 0 && saved) {
        view.scrollTop = positions[target] + saved.delta
      }
      lastHeights.current = revision
    } else if (row && moving) {
      const top = list.offsetTop + row.offsetTop
      const bottom = top + row.offsetHeight
      if (top < view.scrollTop || row.offsetHeight > view.clientHeight) view.scrollTop = top
      else if (bottom > view.scrollTop + view.clientHeight) view.scrollTop = bottom - view.clientHeight
    } else if (before && oldIndex > 0) {
      // Older messages were prepended. Keep the previous first row at its exact visual position.
      const anchor = list.children[oldIndex] as HTMLElement
      view.scrollTop += list.offsetTop + anchor.offsetTop - before.offset
    } else if (follow && (pinned.current || !before?.follow)) {
      view.scrollTop = view.scrollHeight
    } else if (!before) {
      view.scrollTop = 0
    }
    if (before && changed && !pinned.current) {
      const last = items.findIndex(row => row.id === before.last)
      if (last >= 0) updateUnread(n => Math.max(1,n + items.length - last - 1))
    }
    previous.current = {
      cursor,
      branch:scrollKey,
      first,
      offset:
        list.offsetTop + (virtual ? 0 : ((list.firstElementChild as HTMLElement | null)?.offsetTop ?? 0)),
      last: tail?.id,
      content: tail?.content,
      status: tail?.status,
      selected: active >= 0 ? selected : undefined,
      follow,
    }
    measure()
  }, [items, selected, follow, height, loading, onLoadMore, virtual, revision, scrollKey, located, matchVersion])

  useLayoutEffect(() => {
    const view = viewport.current
    const list = stack.current
    if (!view || !list || typeof ResizeObserver === 'undefined') return
    const watch = new ResizeObserver(() => {
      if (follow && pinned.current) view.scrollTop = view.scrollHeight
      measure()
    })
    watch.observe(list)
    watch.observe(view)
    return () => watch.disconnect()
  }, [follow, virtual])

  function jump() {
    const view = viewport.current
    if (!view) return
    view.focus({ preventScroll: true })
    view.scrollTo({
      top: view.scrollHeight,
      behavior: reducedMotion(view) ? 'instant' : 'smooth',
    })
  }
  return (
    <div className={['yuani-message-list', className].filter(Boolean).join(' ')} style={style}>
      {choices.length > 0 && (
        <div role="group" aria-label="对话分支" className="yait-branches" data-tree={branchParents ? true : undefined}>
          {paths.map((path) => {
            const name = path[path.length-1]
            return (
            <button
              type="button"
              key={name}
              style={branchParents ? {marginInlineStart:Math.min(5,path.length-1)*16} : undefined}
              aria-label={path.join(' / ')}
              aria-pressed={name === current}
              onClick={() => {
                if (branch === undefined) chooseBranch(name)
                onBranchChange?.(name)
                locate('')
              }}
            >
              {path.length>1 && <CornerDownRight size={14} aria-hidden />}
              {name}
            </button>
          )})}
        </div>
      )}
      {searchable && (
        <div className="yait-search">
          <input
            aria-label="定位历史消息"
            placeholder="查找历史消息"
            value={query}
            onChange={(e) => {
              find(e.target.value)
              locate('')
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.nativeEvent.isComposing) {
                e.preventDefault()
                go(e.shiftKey ? -1 : 1)
              }
              if (e.key === 'Escape' && query) {
                e.preventDefault()
                e.stopPropagation()
                find('')
                locate('')
              }
            }}
          />
          <span role="status">
            {hit + 1} / {matches.length}
          </span>
          <button type="button" aria-label="上一个匹配" disabled={!matches.length} onClick={() => go(-1)}>
            <ChevronUp size={16} aria-hidden />
          </button>
          <button type="button" aria-label="下一个匹配" disabled={!matches.length} onClick={() => go(1)}>
            <ArrowDown size={16} aria-hidden />
          </button>
        </div>
      )}
      <div
        className="yait-view"
        role="region"
        aria-label={label}
        tabIndex={0}
        ref={viewport}
        onScroll={measure}
        style={{ maxHeight: limit }}
      >
        {(onLoadMore || loading) && (
          <div className="yait-history">
            <button type="button" disabled={loading} onClick={onLoadMore}>
              <ChevronUp size={15} aria-hidden />
              {loading ? '正在加载…' : '加载更早消息'}
            </button>
          </div>
        )}
        {!items.length && !loading && (
          <div className="yait-empty">
            <MessagesSquare aria-hidden size={22} />
            {emptyText}
          </div>
        )}
        <ol
          ref={stack}
          className="yait-stack"
          style={virtual ? { paddingTop: shift + 8, paddingBottom: trailing + 8 } : undefined}
        >
          {items.slice(start, end).map(({ id, ...item }, offset) => {
            const index = offset + start
            return (
              <li
                key={id}
                data-position={index}
                aria-posinset={virtual ? index + 1 : undefined}
                aria-setsize={virtual ? items.length : undefined}
                aria-current={id === selected ? 'true' : undefined}
              >
                {item.group && item.group !== items[index - 1]?.group && (
                  <div className="yait-group">{item.group}</div>
                )}
                <Bubble {...item}
                  version={item.version ?? versions.get(id)}
                  onVersionChange={i => {
                    changeVersion(items[index],i)
                    if (id === located) matchAt(i)
                  }}
                />
                {onSelect && (
                  <button
                    type="button"
                    className="yait-select"
                    aria-label={selectLabel + ' · 第 ' + (index + 1) + ' 条'}
                    aria-pressed={id === selected}
                    onClick={() => {
                      if (selectedId === undefined) choose(id)
                      onSelect(id)
                    }}
                  >
                    {id === selected ? (
                      <Check size={14} aria-hidden />
                    ) : (
                      <CornerDownRight size={14} aria-hidden />
                    )}
                    {selectLabel}
                  </button>
                )}
              </li>
            )
          })}
        </ol>
      </div>
      {away && (
        <button type="button" className="yait-latest" data-unseen={unread > 0} onClick={jump}>
          <ArrowDown size={15} aria-hidden />
          <span aria-live="polite">{unread ? '有新消息' : '回到底部'}{unread>0 && <b className="yait-unread">{unread}</b>}</span>
        </button>
      )}
    </div>
  )
}
