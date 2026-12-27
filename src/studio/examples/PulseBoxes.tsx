import { useState } from 'react'
import { Timer } from 'lucide-react'
import { BoxPlotChart, Card, Segmented, Statistic, Switch } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', gap: 10, flexWrap: 'wrap', alignItems: 'center' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.6 }

const lanes = [
  {
    label: '短跑组',
    color: '#cc5341',
    before: [64, 65, 68, 69, 71, 74, 77, 81, 94],
    after: [61, 62, 65, 66, 67, 68, 69, 72, 77],
  },
  {
    label: '中跑组',
    color: '#315dd2',
    before: [71, 73, 76, 78, 81, 84, 86, 90, 94],
    after: [70, 72, 73, 74, 76, 77, 78, 80, 89],
  },
  {
    label: '长跑组',
    color: '#118675',
    before: [79, 81, 82, 85, 86, 89, 93, 95, 110],
    after: [74, 77, 78, 80, 82, 83, 84, 85, 92],
  },
]
export default function PulseBoxes() {
  const [period, change] = useState('训练前')
  const [lane, pick] = useState(0)
  const [dots, show] = useState(true)
  const [mean, mark] = useState(false)
  const data = lanes.map((g) => ({ ...g, values: period === '训练前' ? g.before : g.after }))
  const entry = data[lane],
    median = entry.values[4]
  return (
    <Card style={stack}>
      <div style={row}>
        <Timer size={19} color="#cc5341" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>400 米分组计时</strong>
        <Segmented aria-label="训练阶段" value={period} options={['训练前', '训练后']} onChange={change} />
      </div>
      <div
        style={{ ...row, gap: 18, padding: '12px 16px', background: 'var(--yuani-canvas)', borderRadius: 12 }}
      >
        <svg width="116" height="78" viewBox="0 0 116 78" aria-hidden>
          <style>
            {
              '@media(prefers-reduced-motion:no-preference){.run-pace-20{animation:run-pace-20 linear infinite}@keyframes run-pace-20{to{stroke-dashoffset:-100}}}'
            }
          </style>
          {data.map((item, i) => {
            const bounds = {
              x: 6 + i * 10,
              y: 6 + i * 10,
              width: 104 - i * 20,
              height: 66 - i * 20,
              rx: 33 - i * 10,
            }
            return (
              <g
                fill="none"
                key={item.label}
                stroke={item.color}
                strokeLinecap="round"
                opacity={i === lane ? 1 : 0.58}
              >
                <rect {...bounds} strokeWidth="8" strokeOpacity=".19" />
                <rect
                  {...bounds}
                  className="run-pace-20"
                  strokeWidth="6"
                  pathLength="100"
                  strokeDasharray="2 98"
                  strokeDashoffset={i * -30}
                  style={{ animationDuration: item.values[4] / 19 + 's' }}
                />
              </g>
            )
          })}
        </svg>
        <div style={{ marginRight: 'auto' }}>
          <strong>{entry.label} · 9 人</strong>
          <div style={quiet}>训练后中位数快 {entry.before[4] - entry.after[4]} 秒</div>
        </div>
        <Statistic
          value={median}
          valueStyle={{ fontSize: 24, color: entry.color }}
          title="单圈中位数"
          suffix="秒"
          duration={400}
        />
      </div>
      <BoxPlotChart
        aria-label="各组单圈耗时"
        data={data}
        unit=" 秒"
        selected={lane}
        onSelect={pick}
        showOutliers={dots}
        showMean={mean}
      />
      <div style={row}>
        <label style={row}>
          <Switch checked={dots} onChange={(e) => show(e.currentTarget.checked)} />
          离群点
        </label>
        <label style={{ ...row, marginLeft: 'auto' }}>
          <Switch checked={mean} onChange={(e) => mark(e.currentTarget.checked)} />
          均值
        </label>
      </div>
      <span style={quiet}>
        选中一组，比较前后两次测试。箱内横线表示中位数，箱体越短，中间一半的成绩越集中。
        {mean ? '菱形表示平均用时。' : ''}
      </span>
    </Card>
  )
}
