import { useState } from 'react'
import { Flag, ArrowLeft, ArrowRight } from 'lucide-react'
import { LineChart, Card, Button, Switch } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const teams = [
  { name: '海蓝队', color: '#2b68d9', values: [65, 68, 66, 61, 60, 63, 59, 58] },
  { name: '朱红队', color: '#d86148', values: [68, 65, 64, 65, 62, 60, 58, 59] },
]
const rounds = teams[0].values.map((_, i) => '第 ' + (i + 1) + ' 圈')
function elapsed(values: number[], lap: number) {
  return values.slice(0, lap + 1).reduce((total, v) => total + v, 0)
}
export default function TrackLine() {
  const [lap, pick] = useState(2)
  const [cumulative, sum] = useState(false)
  const series = teams.map((team) => ({
    ...team,
    values: team.values.map((v, i) => (cumulative ? elapsed(team.values, i) : v)),
  }))
  const gap = series[1].values[lap] - series[0].values[lap]
  return (
    <Card style={grid}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.relay-head{transition:width .44s var(--yuani-ease-out)}}'
        }
      </style>
      <div style={row}>
        <Flag size={18} color="#2b68d9" />
        <strong style={{ marginRight: 'auto' }}>环湖接力 · 8 圈</strong>
        <label style={row}>
          <Switch checked={cumulative} onChange={(e) => sum(e.currentTarget.checked)} />
          累计用时
        </label>
      </div>
      <LineChart
        aria-label="两队用时"
        labels={rounds}
        series={series}
        selected={lap}
        onSelect={pick}
        unit=" 秒"
        smooth={false}
      />
      <div style={{ ...grid, gap: 12, padding: 16, background: 'var(--yuani-canvas)', borderRadius: 12 }}>
        {series.map((team) => (
          <div key={team.name} style={row}>
            <span>{team.name}</span>
            <div
              aria-hidden
              style={{ height: 7, flex: 1, minWidth: 42, borderRadius: 6, background: 'var(--yuani-border)' }}
            >
              <div
                className="relay-head"
                style={{
                  height: 7,
                  borderRadius: 6,
                  width: (team.values[lap] / (cumulative ? 540 : 80)) * 100 + '%',
                  background: team.color,
                }}
              />
            </div>
            <strong style={{ fontVariantNumeric: 'tabular-nums' }}>{team.values[lap]} 秒</strong>
          </div>
        ))}
        <span style={quiet} role="status">
          {rounds[lap]} ·{' '}
          {gap === 0
            ? '两队持平'
            : (gap > 0 ? '海蓝队' : '朱红队') +
              (cumulative ? '累计' : '单圈') +
              '快 ' +
              Math.abs(gap) +
              ' 秒'}
        </span>
      </div>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" disabled={!lap} onClick={() => pick(lap - 1)}>
          <ArrowLeft size={15} />
          上一圈
        </Button>
        <Button disabled={lap === 7} onClick={() => pick(lap + 1)}>
          下一圈
          <ArrowRight size={15} />
        </Button>
      </div>
    </Card>
  )
}
