import { useState } from 'react'
import { Anchor, BookOpen, Compass, KeyRound, Search } from 'lucide-react'
import { Button, Card, MindMap, Segmented, type MindNode } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }
const caseFile: MindNode = {
  id: 'case',
  label: '灯塔失明',
  color: '#384478',
  children: [
    {
      id: 'harbor',
      label: '码头',
      icon: <Anchor size={16} />,
      color: '#0c8993',
      children: [
        { id: 'rope', label: '旧缆绳' },
        { id: 'log', label: '航海日志' },
      ],
    },
    {
      id: 'tower',
      label: '塔顶',
      icon: <Compass size={16} />,
      color: '#a05389',
      children: [{ id: 'lens', label: '透镜' }],
    },
  ],
}
const facts: Record<string, string> = {
  case: '满月那晚，灯塔熄灭了三分钟。依次调查各处的物证。',
  harbor: '只有一条渔船靠岸。看看缆绳和日志。',
  tower: '白墙沾满海盐，透镜上却有一道干净的弧线。',
  rope: '缆绳的新结上粘着几根白色羽毛。',
  log: '水手记录下无数白影，它们逆风飞向塔顶。',
  lens: '透镜被人轻轻转向了内陆，灯芯始终亮着。',
}
const clues = ['rope', 'log', 'lens']

export default function PlotMap() {
  const [direction, orient] = useState<'right' | 'down'>('down')
  const [selected, choose] = useState('case')
  const [seen, collect] = useState<string[]>([])
  const [solved, finish] = useState(false)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
        .plot-clue{animation:plot-clue-in .44s var(--yuani-ease-out)}
        @keyframes plot-clue-in{from{opacity:0;translate:0 5px}}
      }`}</style>
      <div style={row}>
        <BookOpen size={18} aria-hidden color="#384478" />
        <strong style={{ marginRight: 'auto' }}>灯塔谜案</strong>
        <Segmented
          aria-label="构图方向"
          options={[
            { value: 'down', label: '向下' },
            { value: 'right', label: '向右' },
          ]}
          value={direction}
          onChange={(value) => orient(value === 'right' ? 'right' : 'down')}
        />
      </div>
      <MindMap
        aria-label="调查线索"
        root={caseFile}
        direction={direction}
        selected={selected}
        onSelect={(id) => {
          finish(false)
          choose(id)
          if (clues.includes(id) && !seen.includes(id)) collect([...seen, id])
        }}
      />
      <div style={{ ...stack, gap: 12, background: '#f2f3fa', borderRadius: 12, padding: 16 }}>
        <div style={{ ...row, ...muted }}>
          <Search size={16} aria-hidden /> 已调查 {seen.length} / 3
          <div style={{ ...row, gap: 5, marginLeft: 'auto' }} aria-hidden>
            {clues.map((id) => (
              <span
                key={id}
                style={{
                  width: 17,
                  height: 6,
                  borderRadius: 4,
                  background: seen.includes(id) ? '#5367b0' : '#d4d8ea',
                }}
              />
            ))}
          </div>
        </div>
        <div role="status" style={{ color: '#313d68', lineHeight: 1.8 }}>
          <div className="plot-clue" key={selected + String(solved)}>
            {solved ? '守塔人发现迁徙的白鸟被强光吸引。他转开透镜，直到最后一只飞过海峡。' : facts[selected]}
          </div>
        </div>
        <Button
          variant="secondary"
          disabled={seen.length < clues.length}
          onClick={() => {
            if (solved) {
              collect([])
              choose('case')
            }
            finish(!solved)
          }}
        >
          <KeyRound aria-hidden size={16} />
          {solved ? '重新调查' : '揭晓谜底'}
        </Button>
      </div>
    </Card>
  )
}
