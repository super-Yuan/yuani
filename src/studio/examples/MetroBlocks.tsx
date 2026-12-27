import { useEffect, useState } from 'react'
import { TrainFront, Play, Pause } from 'lucide-react'
import { Card, Segmented, Bar3DChart, Switch, Statistic, Button } from '../../lib/Primitives.tsx'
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

const hours = ['07时', '09时', '11时', '13时', '15时', '17时', '19时']
const stations = ['北站', '新港', '花园']
const colors = ['#3565bb', '#228b8c', '#cd6647']
const data = {
  工作日: [
    [650, 880, 390, 530, 480, 860, 660],
    [330, 590, 240, 280, 320, 600, 480],
    [220, 380, 210, 160, 220, 360, 240],
  ],
  周末: [
    [340, 650, 690, 490, 710, 860, 590],
    [140, 340, 410, 320, 380, 510, 460],
    [110, 230, 310, 240, 280, 190, 100],
  ],
}
export default function MetroBlocks() {
  const [day, change] = useState<keyof typeof data>('工作日'),
    [index, pick] = useState(1)
  const [playing, play] = useState(false),
    [numbers, show] = useState(false)
  const [visible, display] = useState<readonly boolean[]>(stations.map(() => true))
  const col = index % hours.length,
    site = Math.floor(index / hours.length)
  useEffect(() => {
    if (!playing) return
    const tick = setInterval(
      () => pick((i) => Math.floor(i / hours.length) * hours.length + ((i + 1) % hours.length)),
      1150,
    )
    return () => clearInterval(tick)
  }, [playing])
  const series = stations.map((name, i) => ({ name, color: colors[i], values: data[day][i] }))
  const total = series.reduce((s, r, i) => s + (visible[i] ? r.values[col] : 0), 0)
  const people = series[site].values[col]
  return (
    <Card style={grid}>
      <div style={row}>
        <TrainFront size={19} color={colors[0]} />
        <strong style={{ marginRight: 'auto' }}>三站客流</strong>
        <Segmented
          aria-label="通行日"
          options={Object.keys(data)}
          value={day}
          onChange={(v) => change(v as keyof typeof data)}
        />
      </div>
      <div style={panel}>
        <div>
          <span style={quiet}>
            {hours[col]} · {stations[site]}入站
          </span>
          <Statistic
            value={people}
            suffix="人"
            duration={450}
            valueStyle={{ fontSize: 24, color: `color-mix(in srgb, ${colors[site]} 70%, var(--yuani-text))` }}
          />
        </div>
        <div>
          <span style={quiet}>{visible.every(Boolean) ? '同时段占比' : '所选站点占比'}</span>
          <Statistic
            value={(100 * people) / total}
            precision={1}
            suffix="%"
            duration={450}
            valueStyle={{ fontSize: 24 }}
          />
        </div>
        <Button onClick={() => play(!playing)}>
          {playing ? <Pause size={14} /> : <Play size={14} />}
          {playing ? '暂停' : '回放'}
        </Button>
        <div style={{ width: '100%', display: 'flex', gap: 3 }} aria-hidden>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.metro-share22{transition:flex-grow .52s var(--yuani-ease-out),opacity .36s}}'
            }
          </style>
          {series.map(
            ({ color, values, name }, i) =>
              visible[i] && (
                <span
                  key={name}
                  className="metro-share22"
                  style={{
                    background: color,
                    flexGrow: values[col],
                    height: 8,
                    borderRadius: 5,
                    opacity: i === site ? 1 : 0.47,
                  }}
                />
              ),
          )}
        </div>
      </div>
      <Bar3DChart
        aria-label="分时入站人数"
        labels={hours}
        series={series}
        rotation={-19}
        gap={0.32}
        max={1000}
        height={295}
        showValues={numbers}
        selected={index}
        onSelect={(i) => {
          play(false)
          pick(i)
        }}
        onVisibilityChange={(mask) => {
          display(mask)
          if (!mask[site]) pick(mask.indexOf(true) * hours.length + col)
        }}
        unit=" 人"
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <label style={row}>
          <Switch checked={numbers} onChange={(e) => show(e.currentTarget.checked)} />
          柱顶数值
        </label>
        <span style={quiet}>每两小时取样。点柱体可暂停回放并切换车站。</span>
      </div>
    </Card>
  )
}
