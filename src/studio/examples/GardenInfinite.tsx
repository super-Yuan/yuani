import { useRef, useState } from 'react'
import { Sprout, Heart } from 'lucide-react'
import { Badge, Card, Button, InfiniteScroll, List } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const plants = [
  ['龟背竹', '天南星科', '#e3f0d4', '#176149'],
  ['金钱树', '天南星科', '#fff0c9', '#476e33'],
  ['琴叶榕', '桑科', '#f8e2db', '#385746'],
  ['竹芋', '竹芋科', '#e4e3fc', '#615385'],
  ['绿萝', '天南星科', '#f6eccc', '#456627'],
  ['橄榄', '橄榄科', '#e7eeda', '#325c48'],
  ['橡皮树', '桑科', '#f4e1d5', '#753c50'],
  ['芦荟', '阿福花科', '#e1f0f2', '#36716f'],
  ['滴水观音', '天南星科', '#e5ecfb', '#264658'],
  ['柠檬', '芸香科', '#faf3c8', '#506d33'],
  ['天堂鸟', '鹤望兰科', '#fbe4d5', '#445e47'],
  ['龙血树', '天门冬科', '#e9eaf8', '#594b73'],
]

function Leaf({ index }: { index: number }) {
  const [, , paper, ink] = plants[index]
  const kind = index % 4
  return (
    <svg width="54" height="54" viewBox="0 0 60 60" aria-hidden style={{ borderRadius: 9, flex: 'none' }}>
      <rect width="60" height="60" fill={paper} />
      <circle cx="40" cy="20" r="14" fill="#fff" opacity=".52" />
      <g transform={'rotate(' + (index % 3 === 0 ? 18 : -14) + ' 30 30)'}>
        {kind === 0 ? (
          <path
            d="M30 44Q9 45 13 31L23 34L13 25Q12 19 16 16L26 25L20 12Q29 7 30 7Q36 9 41 13L34 25L44 16Q48 23 46 26L36 34L47 30Q47 45 30 44"
            fill={ink}
          />
        ) : kind === 1 ? (
          Array.from({ length: 7 }, (_, i) => (
            <ellipse
              key={i}
              cx="30"
              cy="13"
              rx="5"
              ry="10"
              transform={
                'translate(0,' + Math.ceil(i / 2) * 8 + ')rotate(' + (i ? (i % 2 ? -60 : 60) : 0) + ' 30 24)'
              }
              fill={ink}
              opacity={i % 2 ? 0.8 : 1}
            />
          ))
        ) : kind === 2 ? (
          <path d="M30 47Q15 43 19 30C25 22 8 10 29 6C52 11 35 24 42 31C45 42 38 44 30 47" fill={ink} />
        ) : (
          <g fill={ink}>
            {[-55, -31, 0, 31, 55].map((a) => (
              <path
                key={a}
                transform={'rotate(' + a + ' 30 51)'}
                d={'M30 51Q18 40 30 ' + (6 + Math.abs(a) * 0.43) + 'Q42 40 30 51'}
                opacity={1 - Math.abs(a) * 0.006}
              />
            ))}
          </g>
        )}
        <path d="M30 60V22" fill="none" stroke={ink} strokeWidth="2" />
        <path d="M30 47V12" fill="none" stroke={paper} strokeWidth="1.2" />
      </g>
    </svg>
  )
}

export default function GardenInfinite() {
  const [count, append] = useState(4)
  const [saved, save] = useState<string[]>([])
  const view = useRef<HTMLDivElement>(null)
  async function load() {
    const box = view.current!
    const next = box.scrollHeight
    const reveal = next - box.scrollTop - box.clientHeight > 48
    await new Promise((resolve) => setTimeout(resolve, 650))
    append((n) => Math.min(n + 4, plants.length))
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
 .garden-heart[aria-pressed=true] svg{animation:garden-favorite .46s var(--yuani-ease-out)}
 @keyframes garden-favorite{0%{scale:.7}40%{scale:1.32;rotate:-7deg}}
 }`}</style>
      <div style={row}>
        <Sprout size={19} aria-hidden color="var(--yuani-success-text)" />
        <strong style={{ marginRight: 'auto', fontSize: 16 }}>植物图鉴</strong>
        <Badge tone="success" role="status">
          收藏 {saved.length} 种
        </Badge>
      </div>
      <div style={{ ...row, ...muted, justifyContent: 'space-between' }}>
        <span>向下滚动加载</span>
        <span role="status">
          已读入 {count} / {plants.length}
        </span>
      </div>
      <InfiniteScroll
        ref={view}
        aria-label="植物图鉴"
        height={226}
        hasMore={count < plants.length}
        onLoadMore={load}
        endMessage="已收齐 12 种植物"
      >
        <List
          items={plants.slice(0, count)}
          size="small"
          rowKey={(plant) => plant[0]}
          renderItem={([name, family], i) => {
            const active = saved.includes(name)
            return (
              <div style={{ ...row, flexWrap: 'nowrap', paddingRight: 6 }}>
                <Leaf index={i} />
                <div style={{ ...stack, gap: 3, marginRight: 'auto' }}>
                  <strong>{name}</strong>
                  <span style={muted}>{family}</span>
                </div>
                <Button
                  className="garden-heart"
                  variant="secondary"
                  aria-label={(active ? '取消收藏' : '收藏') + name}
                  aria-pressed={active}
                  onClick={() => save(active ? saved.filter((item) => item !== name) : [...saved, name])}
                  style={{
                    padding: 8,
                    borderRadius: '50%',
                    border: 0,
                    color: active ? 'var(--yuani-danger-text)' : 'var(--yuani-muted)',
                    background: active ? 'var(--yuani-danger-soft)' : undefined,
                  }}
                >
                  <Heart aria-hidden size={17} fill={active ? 'currentColor' : 'none'} />
                </Button>
              </div>
            )
          }}
        />
      </InfiniteScroll>
    </Card>
  )
}
