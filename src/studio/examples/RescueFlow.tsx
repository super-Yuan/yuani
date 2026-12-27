import { useState } from 'react'
import { LifeBuoy, RotateCcw, Ship, Stethoscope, Turtle, Waves } from 'lucide-react'
import { Button, Card, Flowchart, Input, Segmented, type FlowNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const stops: FlowNode[] = [
  { id: 'boat', label: '救援艇', kind: 'start', icon: <Ship size={16} />, x: 0, y: 0 },
  { id: 'clinic', label: '诊疗站', color: '#b55266', icon: <Stethoscope size={16} />, x: 192, y: 0 },
  { id: 'pool', label: '康复池', color: '#057c9f', icon: <Waves size={16} />, x: 192, y: 128 },
  { id: 'beach', label: '放归点', kind: 'end', icon: <Turtle size={16} />, x: 0, y: 128 },
]
const route = stops.slice(1).map((stop, i) => ({ from: stops[i].id, to: stop.id }))

export default function RescueFlow() {
  const [nodes, move] = useState(stops)
  const [selected, choose] = useState('clinic')
  const [step, setStep] = useState('16')
  const [revision, reset] = useState(0)
  const [invalid, warn] = useState(false)
  const current = nodes.find((n) => n.id === selected)!
  return (
    <Card style={stack}>
      <div style={row}>
        <LifeBuoy size={19} aria-hidden color="#007e8f" />
        <strong style={{ marginRight: 'auto' }}>海龟救护站</strong>
        <Button
          variant="secondary"
          onClick={() => {
            move(stops)
            reset(revision + 1)
            choose('clinic')
            warn(false)
          }}
        >
          <RotateCcw size={15} aria-hidden /> 复原站点
        </Button>
      </div>
      <div style={row}>
        <span style={{ ...muted, marginRight: 'auto' }}>吸附间距</span>
        <Segmented
          aria-label="吸附间距"
          value={step}
          onChange={setStep}
          options={['1', '16', '32'].map((value) => ({ value, label: value + ' px' }))}
        />
      </div>
      <Flowchart
        key={revision}
        aria-label="海龟救护路径"
        nodes={nodes}
        edges={route}
        height={252}
        onNodesChange={(next) => {
          const changed = next.find((node, i) => node !== nodes[i])
          if (changed && changed.id !== selected) {
            choose(changed.id)
            warn(false)
          }
          move(next)
        }}
        snap={+step}
        selected={selected}
        onSelect={(id) => {
          if (id !== selected) warn(false)
          choose(id)
        }}
      />
      <form
        style={row}
        key={selected + revision}
        noValidate
        onSubmit={(e) => {
          e.preventDefault()
          const label = String(new FormData(e.currentTarget).get('station')).trim()
          if (!label) {
            warn(true)
            e.currentTarget.querySelector('input')?.focus()
            return
          }
          move(nodes.map((n) => (n.id === selected ? { ...n, label } : n)))
        }}
      >
        <Input
          style={{ flex: '1 1 120px' }}
          aria-label="站点名称"
          name="station"
          defaultValue={current.label}
          required
          aria-invalid={invalid || undefined}
          onChange={() => warn(false)}
          maxLength={5}
        />
        <Button type="submit">更新站名</Button>
        {invalid && (
          <span role="alert" style={{ ...muted, flexBasis: '100%', color: 'var(--yuani-danger-text)' }}>
            请输入站点名称。
          </span>
        )}
      </form>
      <span role="status" style={muted}>
        已选 {current.label}（{current.x}, {current.y}）· 拖动站点或按方向键微调。
      </span>
    </Card>
  )
}
