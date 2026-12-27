import { useState } from 'react'
import { Mountain, RotateCcw } from 'lucide-react'
import { Card, Kanban, Button } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const stages = [
  { id: 'saved', title: '想爬' },
  { id: 'active', title: '挑战中', color: 'var(--yuani-warning)' },
  { id: 'done', title: '完攀', color: 'var(--yuani-success)' },
]
const routes = [
  { id: '1', title: '斜阳', column: 'saved', level: 'V3', color: '#ff9865', path: [4, 1, 3, 0, 3, 1] },
  { id: '2', title: '青鸟', column: 'saved', level: 'V2', color: '#45dabe', path: [1, 2, 4, 2, 1, 3] },
  { id: '3', title: '闪电', column: 'active', level: 'V4', color: '#ffd350', path: [5, 4, 1, 3, 0, 2] },
  { id: '4', title: '溪流', column: 'active', level: 'V3', color: '#83afff', path: [2, 5, 2, 4, 1, 3] },
  { id: '5', title: '晚霞', column: 'done', level: 'V1', color: '#f58eac', path: [0, 1, 3, 2, 1, 2] },
]

export default function ClimbBoard() {
  const [cards, move] = useState(routes)
  const next = cards.find((r) => r.column === 'active') ?? cards.find((r) => r.column === 'saved')
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <style>{`@media(prefers-reduced-motion:no-preference){
        .climb-line{stroke-dasharray:1;animation:climb-trace .85s var(--yuani-ease-out)}
        @keyframes climb-trace {from{stroke-dashoffset:1}}
      }`}</style>
      <div style={row}>
        <Mountain size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>北墙 · 抱石训练</strong>
        <Button variant="secondary" onClick={() => move(routes)}>
          <RotateCcw size={15} aria-hidden />
          重置
        </Button>
      </div>
      <div style={{ ...row, borderRadius: 12, background: '#1c2b3e', padding: 16, color: 'white' }}>
        <div style={{ display: 'grid', gap: 6, flex: '1 0 auto' }} role="status">
          <small style={{ color: '#d1dcea' }}>{next ? '下一条路线' : '训练结束'}</small>
          <strong style={{ color: next?.color, fontSize: 19 }}>
            {next ? next.title + ' · ' + next.level : '全部完攀'}
          </strong>
        </div>
        <svg
          viewBox="0 0 208 90"
          width="100%"
          height="86"
          aria-hidden
          style={{ flex: '1 1 145px', minWidth: 0 }}
        >
          {next && (
            <polyline
              key={next.id}
              className="climb-line"
              pathLength="1"
              stroke={next.color}
              fill="none"
              strokeWidth="2"
              points={next.path.map((n, i) => 14 + i * 36 + ',' + (10 + n * 14)).join(' ')}
            />
          )}
          {Array.from({ length: 36 }, (_, i) => {
            const x = Math.floor(i / 6)
            const y = i % 6
            const on = next?.path[x] === y
            return (
              <g
                key={i}
                transform={
                  'translate(' +
                  (14 + x * 36) +
                  ' ' +
                  (10 + y * 14) +
                  ') rotate(' +
                  (((i * 69) % 60) - 30) +
                  ')'
                }
              >
                <path d="M-6 1q0-4 5-5l7 3q3 6-9 5Z" fill={on ? next.color : '#40516c'} />
                <circle r="1" fill="#192235" />
              </g>
            )
          })}
        </svg>
      </div>
      <Kanban
        columns={stages}
        cards={cards}
        onChange={move}
        aria-label="抱石路线"
        renderCard={(r) => (
          <div style={{ display: 'grid', gap: 4 }}>
            <strong>{r.title}</strong>
            <span style={{ ...row, gap: 5, fontSize: 12, color: 'var(--yuani-muted)' }}>
              <i style={{ width: 10, height: 9, borderRadius: '50% 40% 60% 30%', background: r.color }} />
              {r.level}
            </span>
          </div>
        )}
      />
      <small style={{ fontSize: 13, color: 'var(--yuani-muted)' }}>
        把想挑战的路线拖到「挑战中」首位，查看岩点走向。
      </small>
    </Card>
  )
}
