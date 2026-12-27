import { useState } from 'react'
import { Flower2, RotateCcw } from 'lucide-react'
import { Card, RoseChart, Segmented, Slider, Button } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const collections = {
  桃园: ['#ae385a', '#de5c73', '#f9a087', '#f9c987', '#88ad72', '#427f6d'],
  鸢尾: ['#514097', '#7853c4', '#b68eda', '#f3baba', '#7eb6c0', '#3d78ac'],
  金桂: ['#ba5b2d', '#f08f39', '#f2b44a', '#f5d48c', '#7a9b57', '#3c7258'],
}
const recipe = [24, 36, 28, 13, 20, 16]
const names = ['花心', '内瓣', '外瓣', '花蕊', '新叶', '枝干']
export default function PetalRose() {
  const [scheme, set] = useState<keyof typeof collections>('桃园'),
    [parts, update] = useState(recipe),
    [index, pick] = useState(1)
  const colors = collections[scheme]
  return (
    <Card style={grid}>
      <div style={row}>
        <Flower2 color={colors[1]} size={20} />
        <strong style={{ marginRight: 'auto' }}>花笺配色</strong>
        <Segmented
          options={Object.keys(collections)}
          aria-label="花色方案"
          value={scheme}
          onChange={(v) => set(v as keyof typeof collections)}
        />
      </div>
      <div
        aria-label="颜料比例"
        style={{ display: 'flex', overflow: 'hidden', borderRadius: 10, height: 26 }}
      >
        <style>
          {
            '@media(prefers-reduced-motion:no-preference){.yr-dye{transition:flex-grow .44s var(--yuani-ease-out),background .4s}}'
          }
        </style>
        {colors.map((color, i) => (
          <span key={i} className="yr-dye" style={{ background: color, flexGrow: parts[i] }} />
        ))}
      </div>
      <RoseChart
        aria-label="花笺用色"
        data={names.map((label, i) => ({ label, value: parts[i], color: colors[i] }))}
        unit=" 份"
        innerRadius={0.31}
        grid={false}
        gap={5}
        selected={index}
        onSelect={pick}
        max={40}
        legend={false}
      />
      <div style={{ ...panel, ...grid, gap: 10 }}>
        <div style={row}>
          <span style={{ width: 18, height: 18, background: colors[index], borderRadius: 6 }} />
          <strong>
            {names[index]} · {parts[index]} 份
          </strong>
          <span style={quiet}>{colors[index].toUpperCase()}</span>
          <Button variant="secondary" style={{ marginLeft: 'auto' }} onClick={() => update(recipe)}>
            <RotateCcw size={14} />
            重置
          </Button>
        </div>
        <Slider
          aria-label="用色份数"
          value={parts[index]}
          min={1}
          max={40}
          step={1}
          onChange={(v) => update(parts.map((n, i) => (index === i ? v : n)))}
        />
      </div>
      <span style={quiet}>点选花瓣再调整份数，上方色带按实际用量分配宽度。</span>
    </Card>
  )
}
