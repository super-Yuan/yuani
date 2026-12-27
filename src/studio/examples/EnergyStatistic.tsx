import { useState } from 'react'
import { Zap } from 'lucide-react'
import { Card, Statistic, Switch, Segmented } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, gridTemplateColumns: 'minmax(0,1fr)', minWidth: 0 }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const muted = { fontSize: 13, color: 'var(--yuani-muted)' }

const samples = [
  {
    period: '今日',
    ticks: ['00', '04', '08', '12', '16', '20', '24 时'],
    all: [7, 11, 32, 19, 22, 35],
    peak: [0, 0, 20, 11, 16, 9],
  },
  {
    period: '本周',
    ticks: ['一', '二', '三', '四', '五', '六', '日'],
    all: [117, 103, 112, 89, 116, 158, 126],
    peak: [39, 52, 54, 39, 61, 81, 56],
  },
  {
    period: '本月',
    ticks: ['1 日', '6 日', '11 日', '16 日', '21 日', '26 日'],
    all: [526, 604, 556, 780, 618, 645],
    peak: [198, 224, 290, 331, 285, 278],
  },
]
export default function EnergyStatistic() {
  const [period, choose] = useState('今日')
  const [peak, filter] = useState(false)
  const data = samples.find((sample) => sample.period === period)!
  const bars = peak ? data.peak : data.all
  const total = bars.reduce((sum, n) => sum + n, 0) / 10
  const high = Math.max(...data.all)
  return (
    <Card style={stack}>
      <style>{`@media(prefers-reduced-motion:no-preference){
 .energy-column{transition:transform .55s var(--yuani-ease-out), background-color .24s}
 }`}</style>
      <div style={row}>
        <Zap size={19} aria-hidden color="var(--yuani-primary)" />
        <strong style={{ fontSize: 16, marginRight: 'auto' }}>家庭用电</strong>
        <label style={{ ...row, ...muted, cursor: 'pointer' }}>
          只看高峰
          <Switch checked={peak} onChange={(e) => filter(e.currentTarget.checked)} />
        </label>
      </div>
      <Segmented
        block
        aria-label="统计时段"
        value={period}
        onChange={choose}
        options={samples.map((sample) => sample.period)}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Statistic
          value={total}
          title={period + (peak ? '高峰用电量' : '用电量')}
          precision={1}
          suffix="kWh"
        />
        <Statistic value={total * 0.65} title="预估电费" prefix="¥" precision={2} />
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <div
          style={{ ...row, alignItems: 'stretch', height: 100 }}
          role="img"
          aria-label={bars.map((value, i) => data.ticks[i] + ' 起 ' + value / 10 + ' 千瓦时').join('，')}
        >
          {bars.map((value, i) => (
            <div
              key={i}
              style={{
                position: 'relative',
                flex: 1,
                height: '100%',
                borderRadius: 7,
                background: 'var(--yuani-canvas)',
                overflow: 'hidden',
              }}
            >
              <div
                className="energy-column"
                style={{
                  position: 'absolute',
                  inset: 0,
                  background: peak ? 'var(--yuani-chart-2)' : 'var(--yuani-primary)',
                  borderRadius: 7,
                  transformOrigin: 'bottom',
                  transform: 'scaleY(' + value / high + ')',
                  transitionDelay: i * 22 + 'ms',
                }}
              />
            </div>
          ))}
        </div>
        <div
          aria-hidden
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            gap: period === '今日' ? 0 : 10,
            ...muted,
            fontSize: 12,
          }}
        >
          {data.ticks.map((tick) => (
            <span key={tick} style={period === '今日' ? undefined : { flex: 1, textAlign: 'center' }}>
              {tick}
            </span>
          ))}
        </div>
      </div>
      <div style={muted}>按每千瓦时 0.65 元估算。</div>
    </Card>
  )
}
