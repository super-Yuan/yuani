import { useRef, useState } from 'react'
import { Radio, Plus, Check } from 'lucide-react'
import { Badge, Button, Card, InfiniteScroll, List, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const shows = [
  '雨夜书店',
  '星空漫谈',
  '厨房里的诗',
  '山谷回声',
  '夜班列车',
  '琴房来信',
  '旅行手册',
  '潮声入梦',
  '海边旧事',
  '天台花园',
  '风中摇篮',
  '城市微光',
]
const palette = [
  ['#e3e6ff', '#4a4bb1'],
  ['#fce3cf', '#a24918'],
  ['#d6f2e9', '#116856'],
  ['#fce1e9', '#9e3151'],
]

function Wave({ index, queued }: { index: number; queued: boolean }) {
  const [bg, color] = palette[index % 4]
  return (
    <svg
      viewBox="0 0 46 46"
      width="46"
      height="46"
      aria-hidden
      style={{ borderRadius: 10, background: bg, flex: 'none' }}
    >
      {Array.from({ length: 7 }, (_, i) => {
        const h = 8 + Math.round(18 * Math.abs(Math.sin(i * 4 + index)))
        return (
          <rect
            key={i}
            className={queued ? 'radio-queued' : undefined}
            style={{ animationDelay: i * 36 + 'ms' }}
            fill={color}
            x={6 + i * 5}
            y={(46 - h) / 2}
            width="3.5"
            height={h}
            rx="1.75"
          />
        )
      })}
    </svg>
  )
}

export default function RadioInfinite() {
  const [automatic, change] = useState(true),
    [count, append] = useState(4)
  const [queue, toggle] = useState<string[]>([])
  const view = useRef<HTMLDivElement>(null)
  async function load() {
    const box = view.current!
    const next = box.scrollHeight
    const reveal = !automatic || next - box.clientHeight - box.scrollTop > 48
    await new Promise((resolve) => setTimeout(resolve, 560))
    append((n) => Math.min(shows.length, n + 4))
    if (reveal)
      requestAnimationFrame(() =>
        view.current?.scrollTo({
          top: next,
          behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
        }),
      )
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .radio-queued{transform-origin:center;animation:radio-queue .46s var(--yuani-ease-out)}
 @keyframes radio-queue{0%{scale:1 .3}42%{scale:1 1.25}}
 }`}</style>
      <div style={row}>
        <Radio size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>深夜电台</strong>
        <Badge tone="primary" role="status">
          待听 {queue.length} 期
        </Badge>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={{ ...row, cursor: 'pointer' }}>
          <Switch checked={automatic} onChange={(e) => change(e.currentTarget.checked)} />
          自动加载
        </label>
        <span style={muted} role="status">
          {count} / {shows.length} 期
        </span>
      </div>
      <InfiniteScroll
        ref={view}
        height={190}
        auto={automatic}
        aria-label="深夜电台"
        hasMore={count < shows.length}
        onLoadMore={load}
        endMessage="本季节目已全部加载"
      >
        <List
          items={shows.slice(0, count)}
          rowKey={(name) => name}
          size="small"
          renderItem={(name, i) => {
            const active = queue.includes(name)
            return (
              <div style={{ ...row, flexWrap: 'nowrap', paddingInline: 4 }}>
                <Wave index={i} queued={active} />
                <div style={{ ...stack, gap: 3, marginRight: 'auto' }}>
                  <strong>{name}</strong>
                  <span style={{ ...muted, fontSize: 12 }}>
                    EP.{String(i + 1).padStart(2, '0')} · {18 + ((i * 7) % 21)} 分钟
                  </span>
                </div>
                <Button
                  aria-label={(active ? '移除' : '加入') + name}
                  aria-pressed={active}
                  variant={active ? 'primary' : 'secondary'}
                  style={{ padding: 8, borderRadius: '50%', flex: 'none' }}
                  onClick={() => toggle(active ? queue.filter((x) => x !== name) : [...queue, name])}
                >
                  {active ? <Check aria-hidden size={16} /> : <Plus size={16} aria-hidden />}
                </Button>
              </div>
            )
          }}
        />
      </InfiniteScroll>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <span style={{ ...muted, maxWidth: 195 }} role="status">
          {queue.length ? '下一期 · ' + queue[0] : '加入待听队列'}
        </span>
        <Button variant="secondary" disabled={!queue.length} onClick={() => toggle([])}>
          清空待听
        </Button>
      </div>
    </Card>
  )
}
