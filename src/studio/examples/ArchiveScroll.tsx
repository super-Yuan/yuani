import { useState, useRef } from 'react'
import { Disc3, Heart, ArrowDownToLine, ArrowUpToLine } from 'lucide-react'
import { Scrollbar, Button, Badge, Card } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, lineHeight: 1.65, color: 'var(--yuani-muted)' }

const records = [
  ['晴空', '竹原', '#fdb86b', '#71374c'],
  ['星期日的窗', '午睡电台', '#67b8c1', '#245265'],
  ['落日散场', '金色街区', '#ea8e76', '#8c2e4d'],
  ['霓虹桥', '青石', '#b39be2', '#423976'],
  ['白桦', '木可', '#95c0a0', '#205450'],
  ['城际列车', '远声', '#8eb8ea', '#264985'],
  ['茶与风', '风禾', '#d6af78', '#70462b'],
  ['此时彼刻', '慢速乐队', '#ec9ebd', '#6c4058'],
]
export default function ArchiveScroll() {
  const [saved, save] = useState<string[]>([])
  const viewport = useRef<HTMLDivElement>(null)
  function jump(end: boolean) {
    const box = viewport.current!
    box.scrollTo({
      top: end ? box.scrollHeight : 0,
      behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  return (
    <Card style={stack}>
      <div style={row}>
        <Disc3 size={19} color="var(--yuani-primary)" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>唱片收藏</strong>
        <Badge role="status" tone="primary">
          已收藏 {saved.length} 张
        </Badge>
      </div>
      <Scrollbar ref={viewport} aria-label="唱片目录" height={242}>
        <div style={{ ...stack, gap: 8 }}>
          {records.map(([name, artist, paper, ink], i) => {
            const liked = saved.includes(name)
            return (
              <div
                key={name}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '44px minmax(0,1fr) auto',
                  alignItems: 'center',
                  gap: 10,
                  padding: 10,
                  borderRadius: 10,
                  background: 'var(--yuani-canvas)',
                }}
              >
                <svg viewBox="0 0 48 48" width="44" height="44" style={{ borderRadius: 6 }} aria-hidden>
                  <rect width="48" height="48" fill={paper} />
                  <circle cx={14 + (i % 4) * 6} cy="18" r="11" fill="#fff3c9" />
                  <path d={'M0 48V' + (26 + (i % 3) * 4) + 'Q25 ' + i * 5 + ' 48 29V48Z'} fill={ink} />
                  <path fill="none" stroke="#fff3c9" strokeWidth="1.5" d="M6 39H19M6 42H13" />
                </svg>
                <div style={{ ...stack, gap: 2 }}>
                  <strong>{name}</strong>
                  <span style={muted}>{artist}</span>
                </div>
                <Button
                  aria-label={(liked ? '取消收藏' : '收藏') + name}
                  aria-pressed={liked}
                  variant="secondary"
                  style={{
                    padding: 0,
                    width: 34,
                    borderRadius: '50%',
                    minHeight: 34,
                    height: 34,
                    color: liked ? 'var(--yuani-danger-text)' : 'var(--yuani-muted)',
                  }}
                  onClick={() => save(liked ? saved.filter((s) => s !== name) : [...saved, name])}
                >
                  <Heart size={16} fill={liked ? 'currentColor' : 'none'} aria-hidden />
                </Button>
              </div>
            )
          })}
        </div>
      </Scrollbar>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" onClick={() => jump(false)}>
          <ArrowUpToLine size={15} aria-hidden />
          回到开头
        </Button>
        <Button onClick={() => jump(true)}>
          <ArrowDownToLine size={15} aria-hidden />
          跳到末尾
        </Button>
      </div>
    </Card>
  )
}
