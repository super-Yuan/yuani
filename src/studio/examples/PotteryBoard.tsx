import { useState } from 'react'
import { Flame, RotateCcw } from 'lucide-react'
import { Card, Kanban, Button, Progress } from '../../lib/Primitives.tsx'

const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const stages = [
  { id: 'clay', title: '拉坯', color: '#b28463' },
  { id: 'glaze', title: '上釉', color: '#267c87' },
  { id: 'kiln', title: '入窑', color: '#dc6a39' },
]
const pieces = [
  {
    id: 'a',
    title: '月白瓶',
    color: '#7992c1',
    column: 'clay',
    shape: 'M27 8h14c-8 24 28 13 6 48H21C-1 21 35 32 27 8Z',
  },
  {
    id: 'b',
    title: '春水盏',
    color: '#338379',
    column: 'clay',
    shape: 'M6 23h56Q57 48 44 50l2 5H22l2-5Q11 48 6 23Z',
  },
  {
    id: 'c',
    title: '山茶罐',
    color: '#ca623d',
    column: 'glaze',
    shape: 'M17 16h34l-4 4q17 10 5 35H16Q4 30 21 20Z',
  },
  {
    id: 'd',
    title: '松石瓶',
    color: '#3a899e',
    column: 'glaze',
    shape: 'M26 6h16l-3 19q20 9 8 31H21Q9 34 29 25Z',
  },
  { id: 'e', title: '琥珀杯', color: '#b47127', column: 'kiln', shape: 'M14 16h40l-6 37H20Z' },
]

export default function PotteryBoard() {
  const [cards, arrange] = useState(pieces)
  const fired = cards.filter((p) => p.column === 'kiln').length
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <style>{`@media(prefers-reduced-motion:no-preference){
        .pottery-glaze { animation: pottery-dip .55s var(--yuani-ease-out) backwards }
        @keyframes pottery-dip { from {clip-path:inset(100% 0 0 0)} to{clip-path:inset(0)} }
      }`}</style>
      <div style={row}>
        <Flame size={18} color="#c95327" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>溪谷陶坊 · 春窑</strong>
        <span style={muted} role="status">
          {fired === pieces.length ? '全部入窑，可以点火' : '还差 ' + (pieces.length - fired) + ' 件入窑'}
        </span>
      </div>
      <Progress
        value={fired}
        max={pieces.length}
        aria-label="入窑进度"
        showLabel={false}
        tone={fired === pieces.length ? 'success' : 'warning'}
      />
      <Kanban
        aria-label="陶艺工序"
        columns={stages}
        cards={cards}
        onChange={arrange}
        empty="等待器物"
        renderCard={({ title, color, shape, column }) => (
          <div style={{ textAlign: 'center', fontSize: 12 }}>
            <svg
              viewBox="0 0 68 62"
              width="100%"
              height="62"
              aria-hidden
              style={{ display: 'block', marginBottom: 4 }}
            >
              <ellipse cx="34" cy="56" rx="22" ry="3" fill="#b18461" opacity=".18" />
              <path d={shape} fill="#cf9e7c" />
              {column !== 'clay' && (
                <g className="pottery-glaze">
                  <path d={shape} fill={color} opacity={column === 'kiln' ? 1 : 0.72} />
                  <path
                    d="M19 32q7-7 15 0t15 0m-29 6q7-7 14 0t14 0"
                    fill="none"
                    stroke="#fff7da"
                    strokeWidth="2"
                  />
                  <path d="M28 45q6 3 12 0" fill="none" stroke="#fff7da" />
                </g>
              )}
              {column === 'kiln' && <path d="M55 3q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9" fill="#ec9e24" />}
            </svg>
            <strong>{title}</strong>
          </div>
        )}
      />
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>拖动器物换工序，看看釉色变化</span>
        <Button variant="secondary" onClick={() => arrange(pieces)}>
          <RotateCcw size={15} aria-hidden />
          复原
        </Button>
      </div>
    </Card>
  )
}
