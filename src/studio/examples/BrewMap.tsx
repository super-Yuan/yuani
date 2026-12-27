import { useState } from 'react'
import { Bean, Cherry, Coffee, Flower2, RotateCcw } from 'lucide-react'
import { Button, Card, MindMap, type MindNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const families = [
  { id: 'fruit', label: '果香', color: '#bf5164', icon: <Cherry size={16} />, notes: ['西柚', '红莓'] },
  { id: 'flower', label: '花香', color: '#795abc', icon: <Flower2 size={16} />, notes: ['茉莉', '桂花'] },
  { id: 'toast', label: '烘烤', color: '#985220', icon: <Bean size={16} />, notes: ['可可', '杏仁'] },
]
const notes = families.flatMap((f) => f.notes)

export default function BrewMap() {
  const [tastes, record] = useState(['红莓'])
  const [active, choose] = useState('红莓')
  const [collapsed, fold] = useState<string[]>(['toast'])
  const root: MindNode = {
    id: 'bean',
    label: '风味',
    color: '#714330',
    icon: <Coffee size={16} />,
    children: families.map(({ notes, ...family }) => ({
      ...family,
      children: notes.map((id) => ({ id, label: (tastes.includes(id) ? '✓ ' : '') + id })),
    })),
  }
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
        .brew-sector{transition:stroke .42s ease, opacity .42s ease}
      }`}</style>
      <div style={row}>
        <Coffee size={18} aria-hidden color="#714330" />
        <strong style={{ marginRight: 'auto' }}>咖啡风味轮</strong>
        <Button
          variant="secondary"
          disabled={!tastes.length}
          onClick={() => {
            record([])
            choose('bean')
          }}
        >
          <RotateCcw size={15} aria-hidden /> 清空
        </Button>
      </div>
      <MindMap
        aria-label="香气家族"
        root={root}
        selected={active}
        collapsed={collapsed}
        onCollapsedChange={fold}
        height={316}
        onSelect={(id) => {
          choose(id)
          if (!notes.includes(id)) return
          record(tastes.includes(id) ? tastes.filter((t) => t !== id) : [...tastes, id])
        }}
      />
      <div style={{ ...row, padding: 14, gap: 16, background: '#fdf7ee', borderRadius: 12 }}>
        <svg viewBox="0 0 92 92" width={84} aria-hidden>
          {notes.map((note, i) => (
            <circle
              key={note}
              className="brew-sector"
              r="32"
              cx="46"
              cy="46"
              pathLength={60}
              strokeDasharray="9.4 50.6"
              strokeWidth="18"
              fill="none"
              stroke={families[Math.floor(i / 2)].color}
              opacity={tastes.includes(note) ? 1 : 0.2}
              transform={'rotate(' + (i * 60 - 90) + ' 46 46)'}
            />
          ))}
          <text x="46" y="51" textAnchor="middle" fill="#714330" fontSize="18">
            {tastes.length}
          </text>
        </svg>
        <div style={{ ...stack, gap: 6, flex: '1 1 136px' }}>
          <small style={muted}>手冲品鉴卡 · 01</small>
          <strong role="status" style={{ color: '#714330' }}>
            {tastes.join(' / ') || '等待品鉴'}
          </strong>
        </div>
      </div>
      <span style={muted}>点击具体香气加入风味轮，再点一次可移除。</span>
    </Card>
  )
}
