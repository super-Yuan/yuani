import { useState } from 'react'
import { Aperture } from 'lucide-react'
import { Card, RadarChart, Segmented } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0, gap: 16 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const lenses = [
  { name: '24 mm', values: [79, 65, 87, 94, 62, 79], title: '广角', mark: '#347fd9' },
  { name: '50 mm', values: [96, 90, 58, 85, 91, 83], title: '标准', mark: '#108a78' },
  { name: '85 mm', values: [89, 97, 81, 64, 49, 94], title: '人像', mark: '#d37538' },
]
const labels = ['锐度', '虚化', '防抖', '对焦', '便携', '逆光']
const pairs = {
  '24+50': [lenses[0], lenses[1]],
  '50+85': [lenses[1], lenses[2]],
  '24+85': [lenses[0], lenses[2]],
}
function Glass({ index }: { index: number }) {
  const r = 23 + index * 4
  return (
    <svg width={60} height={60} viewBox="0 0 72 72" aria-hidden>
      <circle cx="36" cy="36" r="35" fill="#233347" />
      <circle
        cx="36"
        cy="36"
        r="32"
        fill="#304050"
        stroke="#aab8c8"
        strokeWidth="2"
        strokeDasharray="1.2 2.2"
      />
      <circle
        className="lens-glass"
        cx="36"
        cy="36"
        r={r - 2}
        stroke={lenses[index].mark}
        strokeWidth="2.5"
        fill="#101b2b"
      />
      <circle className="lens-glass" cx="36" cy="36" r={r - 5} fill="#1c3548" />
      <g className="lens-iris" style={{ transform: 'rotate(' + index * 24 + 'deg)' }}>
        {Array.from({ length: 8 }, (_, i) => (
          <path
            key={i}
            transform={'rotate(' + 45 * i + ' 36 36)'}
            d="M29 29H43L48 22L41 18H32Z"
            fill="#40657a"
          />
        ))}
      </g>
      <circle cx="36" cy="36" r="8" fill="#101c2f" />
      <ellipse cx="29" cy="23" rx="6" ry="3" fill="#bcecef" opacity=".8" />
      <circle cx="43" cy="48" r="3.5" fill="#8dc6d0" opacity=".7" />
      <circle cx="35" cy="8" r="2" fill="#ed7b78" />
    </svg>
  )
}
export default function LensRadar() {
  const [pair, choose] = useState<keyof typeof pairs>('24+50')
  const [index, select] = useState(0)
  const entries = pairs[pair]
  return (
    <Card style={grid}>
      <style>{`.lens-iris{transform-origin:36px 36px}@media(prefers-reduced-motion:no-preference){.lens-iris{transition:transform .5s var(--yuani-ease-out)}.lens-glass{transition:r .46s var(--yuani-ease-out),stroke .38s}}`}</style>
      <div style={row}>
        <Aperture size={20} color="#155d94" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>镜头档案</strong>
        <span style={muted}>模拟评测 · 满分 100</span>
      </div>
      <Segmented
        options={Object.keys(pairs)}
        aria-label="比较镜头焦距（毫米）"
        value={pair}
        onChange={(value) => choose(value as keyof typeof pairs)}
        block
      />
      <RadarChart
        aria-label="镜头对比"
        height={276}
        labels={labels}
        max={100}
        selected={index}
        onSelect={select}
        legend={false}
        series={entries.map(({ mark, ...s }) => ({ ...s, color: mark }))}
      />
      <div
        role="status"
        style={{
          display: 'grid',
          gap: 12,
          gridTemplateColumns: 'repeat(auto-fit,minmax(min(100%,194px),1fr))',
        }}
      >
        {entries.map((lens, i) => (
          <div key={i} style={{ ...row, padding: 12, borderRadius: 12, background: lens.mark + '10' }}>
            <Glass index={lenses.indexOf(lens)} />
            <div style={{ ...grid, gap: 3 }}>
              <div style={{ ...row, gap: 7 }}>
                <i style={{ width: 9, height: 9, borderRadius: 10, background: lens.mark }} />
                <strong>
                  {lens.name} {lens.title}
                </strong>
              </div>
              <span style={muted}>
                {labels[index]} {lens.values[index]} 分
              </span>
            </div>
          </div>
        ))}
      </div>
      <span style={muted}>选择两支镜头，点选雷达图的任一维度查看分数。</span>
    </Card>
  )
}
