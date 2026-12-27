import { useState } from 'react'
import { Trees } from 'lucide-react'
import { Card, Segmented, Bar3DChart, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const species = ['云杉', '青冈', '水杉', '山桐']
const zones = ['北坡', '中坡', '南坡']
const colors = ['#197a68', '#3b74bd', '#8c7d45']
const metrics = {
  树高: [
    [19, 13, 21, 12],
    [15, 16, 18, 10],
    [11, 7, 12, 9],
  ],
  树龄: [
    [18, 22, 15, 19],
    [12, 12, 19, 17],
    [10, 8, 10, 13],
  ],
  胸径: [
    [32, 27, 35, 29],
    [20, 21, 31, 19],
    [17, 12, 20, 22],
  ],
}
const units = { 树高: ' m', 树龄: ' 年', 胸径: ' cm' }
export default function ForestBlocks() {
  const [metric, change] = useState<keyof typeof metrics>('树高'),
    [current, pick] = useState(6)
  const zone = Math.floor(current / 4),
    tree = current % 4
  const age = metrics.树龄[zone][tree]
  const series = zones.map((name, i) => ({ name, color: colors[i], values: metrics[metric][i] }))
  return (
    <Card style={grid}>
      <div style={row}>
        <Trees size={19} color={colors[0]} />
        <strong style={{ marginRight: 'auto' }}>林地样方</strong>
        <Segmented
          aria-label="样方指标"
          options={Object.keys(metrics)}
          value={metric}
          onChange={(v) => change(v as keyof typeof metrics)}
        />
      </div>
      <div style={panel}>
        <div style={{ ...row, flex: '1 1 190px' }}>
          <svg width="86" style={{ maxWidth: '39%', height: 'auto' }} viewBox="0 0 100 100" aria-hidden>
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.tree-ring22{animation:tree-ring22 .52s var(--yuani-ease-out) backwards;transform-origin:50% 50%}@keyframes tree-ring22{from{scale:.67;opacity:0}}}'
              }
            </style>
            <path
              d="M49 3C79 3 92 18 96 45S88 91 58 96S7 88 3 57S19 4 49 3Z"
              fill="#ebb773"
              stroke="#93552f"
              strokeWidth="4"
            />
            <g key={current} fill="none" stroke="#975e2c" strokeWidth="1.1">
              {Array.from({ length: age }, (_, i) => (
                <ellipse
                  key={i}
                  className="tree-ring22"
                  style={{
                    transformOrigin: '50px 50px',
                    transform: 'rotate(' + (current * 23 + i * 4) + 'deg)',
                    animationDelay: i * 19 + 'ms',
                  }}
                  cx={50 + 2 * Math.sin(i * 0.4)}
                  cy={50 + 2 * Math.cos(i * 0.6)}
                  rx={(42 * (i + 1)) / age}
                  ry={(39 * (i + 1)) / age}
                />
              ))}
            </g>
          </svg>
          <div>
            <strong>
              {zones[zone]} · {species[tree]}
            </strong>
            <div style={quiet}>年轮 {age} 圈</div>
          </div>
        </div>
        <div style={{ ...row, flex: '1 1 197px', justifyContent: 'space-between' }}>
          {(Object.keys(metrics) as (keyof typeof metrics)[]).map((m) => (
            <Statistic
              key={m}
              title={m}
              value={metrics[m][zone][tree]}
              suffix={units[m]}
              valueStyle={{
                fontSize: 20,
                color:
                  metric === m
                    ? `color-mix(in srgb, ${colors[zone]} 70%, var(--yuani-text))`
                    : 'var(--yuani-text)',
              }}
              duration={410}
            />
          ))}
        </div>
      </div>
      <Bar3DChart
        aria-label={'林木' + metric}
        labels={species}
        series={series}
        selected={current}
        onSelect={pick}
        onVisibilityChange={(visible) => {
          if (!visible[zone]) pick(visible.indexOf(true) * species.length + tree)
        }}
        height={295}
        unit={units[metric]}
        elevation={34}
        rotation={-26}
      />
      <span style={quiet}>选择一株样木查看年轮。切换上方指标可对照同一株树的高度、年龄与胸径。</span>
    </Card>
  )
}
