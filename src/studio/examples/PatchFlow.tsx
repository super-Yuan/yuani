import { useState } from 'react'
import { Cable, MicVocal, Speaker, Waves, SlidersHorizontal, RotateCcw } from 'lucide-react'
import { Button, Card, Flowchart, type FlowNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const equipment: FlowNode[] = [
  { id: 'mic', label: '人声', kind: 'start', icon: <MicVocal size={16} />, x: 0, y: 0 },
  { id: 'echo', label: '回声', color: '#8862c9', icon: <Waves size={16} />, x: -96, y: 104 },
  { id: 'eq', label: '均衡', color: '#008379', icon: <SlidersHorizontal size={16} />, x: 96, y: 104 },
  { id: 'out', label: '音箱', kind: 'end', icon: <Speaker size={16} />, x: 0, y: 208 },
]
const initial = [{ from: 'mic', to: 'echo' }]

export default function PatchFlow() {
  const [edges, wire] = useState(initial)
  const [selected, choose] = useState('echo')
  const [error, report] = useState('')
  const [revision, reset] = useState(0)
  const active = new Set(['mic'])
  // A source may feed two effects. One pass per device also handles reversed patch order.
  for (const _ of equipment) for (const edge of edges) if (active.has(edge.from)) active.add(edge.to)
  const live = active.has('out')
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
        .patch-live i{animation:patch-level 1.6s ease-in-out 2 alternate}
        @keyframes patch-level{0%,70%{scale:1 .28}25%{scale:1 1.15}50%,100%{scale:1 1}}
      }`}</style>
      <div style={row}>
        <Cable aria-hidden size={19} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>声音接线台</strong>
        <Button
          variant="secondary"
          onClick={() => {
            wire(initial)
            choose('echo')
            report('')
            reset(revision + 1)
          }}
        >
          <RotateCcw size={15} aria-hidden /> 复位
        </Button>
      </div>
      <div style={{ ...stack, gap: 8, padding: 14, borderRadius: 12, background: '#19283d', color: '#daf6ee' }}>
        <div style={{ ...row, fontSize: 12, justifyContent: 'space-between' }}>
          <span>模拟信号 · OUT</span>
          <span role="status">{live ? '已接通' : '等待音箱接入'}</span>
        </div>
        <div
          className={live ? 'patch-live' : ''}
          style={{ ...row, flexWrap: 'nowrap', height: 42, gap: 3 }}
          aria-hidden
        >
          {Array.from({ length: 46 }, (_, i) => (
            <i
              key={i}
              style={{
                flex: 1,
                borderRadius: 4,
                animationDelay: -i * 0.06 + 's',
                height: live ? 6 + Math.abs(Math.sin(i * 0.76)) * (18 + 12 * Math.sin(i * 0.36)) : 3,
                background: live ? '#65daba' : '#6e8299',
              }}
            />
          ))}
        </div>
      </div>
      <Flowchart
        key={revision}
        aria-label="声音路由"
        nodes={equipment}
        edges={edges}
        height={292}
        selected={selected}
        onSelect={choose}
        onEdgesChange={(next) => {
          if (next.some((edge) => edge.to === 'mic' || edge.from === 'out'))
            return report('人声只能输出，音箱只能接收。')
          if (next.some((edge) => next.some((other) => edge.from === other.to && edge.to === other.from)))
            return report('请先断开相反方向的线路，避免反馈。')
          report('')
          wire(next)
        }}
      />
      <span style={muted} role="status">
        {error ||
          (live ? '再次连接同一对节点可以断开线路。' : '选中回声，点击「连线」后再点音箱，查看模拟电平。')}
      </span>
    </Card>
  )
}
