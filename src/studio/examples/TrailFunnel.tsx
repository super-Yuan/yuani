import { useState } from 'react'
import { MountainSnow, LocateFixed } from 'lucide-react'
import { Card, FunnelChart, Segmented, Button, Switch } from '../../lib/Primitives.tsx'

const stack = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16, minWidth: 0 }
const row = { display: 'flex', gap: 10, alignItems: 'center', flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const trails = [
  { name: '北峰线', stops: ['起跑', '松林', '垭口', '山脊', '终点'], counts: [432, 398, 272, 192, 167] },
  { name: '溪谷线', stops: ['起跑', '渡口', '青石桥', '瀑布', '终点'], counts: [380, 325, 303, 221, 196] },
]
const colors = ['#245b65', '#267774', '#319784', '#60ae86', '#a0bd6d']
export default function TrailFunnel() {
  const [name, switchTo] = useState(trails[0].name)
  const [focus, pick] = useState(4)
  const [first, compare] = useState(false)
  const { stops, counts } = trails.find((t) => t.name === name)!
  const losses = counts.map((v, i) => (i ? counts[i - 1] - v : 0))
  const drops = losses.map((loss, i) => (i ? loss / counts[i - 1] : 0))
  const biggest = drops.indexOf(Math.max(...drops))
  return (
    <Card style={stack}>
      <div style={row}>
        <MountainSnow size={20} aria-hidden color="#216858" />
        <strong style={{ marginRight: 'auto' }}>山径接力 · 打卡人数</strong>
        <Segmented
          aria-label="选择路线"
          options={trails.map((t) => t.name)}
          value={name}
          onChange={(n) => {
            switchTo(n)
            pick(4)
          }}
        />
      </div>
      <FunnelChart
        aria-label={name + '打卡统计'}
        data={stops.map((label, i) => ({ label, value: counts[i], color: colors[i] }))}
        selected={focus}
        onSelect={pick}
        rateBase={first ? 'first' : 'previous'}
        unit=" 人"
      />
      <div
        style={{ ...row, background: '#edf8f3', color: '#20554b', padding: '14px 16px', borderRadius: 12 }}
      >
        <div role="status" style={{ marginRight: 'auto', display: 'grid', gap: 4 }}>
          <strong>
            {focus ? stops[focus - 1] + ' → ' + stops[focus] : stops[0]}
            {focus === biggest ? ' · 人数降幅最大' : ''}
          </strong>
          <span style={muted}>
            {focus
              ? `较前站减少 ${losses[focus]} 人（${(drops[focus] * 100).toFixed(1)}%）`
              : '共 ' + counts[0] + ' 人出发'}
          </span>
        </div>
        <Button variant="secondary" disabled={focus === biggest} onClick={() => pick(biggest)}>
          <LocateFixed size={15} aria-hidden />
          定位最大降幅
        </Button>
      </div>
      <label style={{ ...row, fontSize: 13 }}>
        <Switch checked={first} onChange={(e) => compare(e.currentTarget.checked)} />
        百分比按{first ? '起点人数' : '前站人数'}计算
      </label>
    </Card>
  )
}
