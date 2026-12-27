import { useLayoutEffect, useRef, useState } from 'react'
import { MailOpen, RotateCcw } from 'lucide-react'
import { Badge, Button, Card, InfiniteScroll, List } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const cards = [
  ['大理', '风把洱海吹成一片碎银。'],
  ['泉州', '看见红砖墙，听见巷子里的南音。'],
  ['舟山', '把海上的第一缕阳光寄给你。'],
  ['厦门', '渡轮靠岸了，琴声还在耳边。'],
  ['桂林', '小竹筏划开水里的青山。'],
  ['敦煌', '踩过沙丘，鞋里藏了半个黄昏。'],
  ['景德镇', '新烧的茶杯留给你。'],
  ['青岛', '红瓦、绿树，还有一阵海风。'],
  ['阿勒泰', '在草场睡了一觉，梦里都是风。'],
]
const stamps = [
  ['#b6dfe6', '#31637b'],
  ['#ffd6ab', '#a04633'],
  ['#d9dfaa', '#4b6948'],
]

function Stamp({ index }: { index: number }) {
  const [sky, ink] = stamps[index % 3]
  return (
    <svg
      width="52"
      height="64"
      viewBox="0 0 52 64"
      aria-hidden
      style={{ transform: 'rotate(' + (index % 2 ? 5 : -4) + 'deg)' }}
    >
      <rect width="52" height="64" fill={sky} />
      <rect x="4" y="4" width="44" height="56" fill="none" stroke="#fff" strokeWidth="2" />
      <circle cx={16 + (index % 3) * 10} cy="17" r="7" fill="#fffcdb" />
      <path d={'M5 34L' + (14 + (index % 4) * 5) + ' 17L34 35L45 26L47 30V59H5Z'} fill={ink} opacity=".67" />
      <path d="M5 44L36 26L47 33V59H5Z" fill={ink} />
      <text x="10" y="54" fill="white" fontSize="10" fontWeight="650">
        0{index + 1}
      </text>
      <rect width="52" height="64" fill="none" stroke="#fff" strokeWidth="5" strokeDasharray="2 3" />
    </svg>
  )
}

export default function PostInfinite() {
  const [count, setCount] = useState(3)
  const failOnce = useRef(true)
  const view = useRef<HTMLDivElement>(null)
  const firstNew = useRef(0)
  useLayoutEffect(() => {
    const box = view.current!
    box.scrollTo({
      top: count === 3 ? 0 : firstNew.current,
      behavior: window.matchMedia('(prefers-reduced-motion:reduce)').matches ? 'instant' : 'smooth',
    })
  }, [count])
  async function collect() {
    await new Promise((resolve) => setTimeout(resolve, 630))
    if (failOnce.current) {
      failOnce.current = false
      throw new Error('模拟收取失败')
    }
    firstNew.current = view.current?.scrollHeight ?? 0
    setCount((n) => Math.min(cards.length, n + 3))
  }
  function restart() {
    failOnce.current = true
    setCount(3)
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <MailOpen size={18} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>旅行来信</strong>
        <Badge tone="primary" role="status">
          已收 {count} 封
        </Badge>
      </div>
      <InfiniteScroll
        ref={view}
        aria-label="旅行来信"
        auto={false}
        height={272}
        hasMore={count < cards.length}
        onLoadMore={collect}
        endMessage="9 封来信全部送达"
      >
        <List
          items={cards.slice(0, count)}
          size="small"
          split={false}
          rowKey={(card) => card[0]}
          renderItem={([city, words], i) => (
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '52px minmax(0,1fr)',
                alignItems: 'center',
                gap: 14,
                padding: 12,
                borderRadius: 10,
                background: 'var(--yuani-canvas)',
              }}
            >
              <Stamp index={i} />
              <div style={{ ...stack, gap: 5 }}>
                <strong>来自{city}</strong>
                <span style={{ ...muted, lineHeight: 1.65 }}>{words}</span>
              </div>
            </div>
          )}
        />
      </InfiniteScroll>
      {count < cards.length ? (
        <span style={muted}>每次收取 3 封，首次模拟网络中断，可重试。</span>
      ) : (
        <Button variant="secondary" onClick={restart}>
          <RotateCcw size={15} aria-hidden />
          重新收取
        </Button>
      )}
    </Card>
  )
}
