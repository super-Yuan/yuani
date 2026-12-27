import { useState } from 'react'
import { Coffee, Trophy, TrendingUp } from 'lucide-react'
import { Button, Card, ScatterChart, Segmented, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const beans = {
  耶加雪菲: [
    [110, 76, 89],
    [122, 81, 89],
    [128, 83, 91],
    [135, 78, 90],
    [141, 87, 92],
    [148, 86, 91],
    [153, 92, 92],
    [160, 88, 90],
    [165, 90, 91],
    [172, 83, 93],
    [178, 85, 94],
  ],
  曼特宁: [
    [112, 75, 88],
    [120, 77, 89],
    [134, 81, 87],
    [138, 85, 88],
    [144, 79, 89],
    [147, 84, 89],
    [157, 87, 90],
    [163, 91, 89],
    [170, 93, 90],
    [177, 89, 88],
    [185, 85, 91],
  ],
}
export default function RoastScatter() {
  const [bean, choose] = useState('耶加雪菲')
  const [cup, pick] = useState(6)
  const [trend, fit] = useState(true)
  const batch = beans[bean as keyof typeof beans]
  const data = batch.map(([x, y], i) => ({
    label: '样杯 ' + String(i + 1).padStart(2, '0'),
    x,
    y,
    color: bean === '耶加雪菲' ? '#bf6738' : '#6a56b3',
  }))
  const best = batch.findIndex(([, score]) => score === Math.max(...batch.map((row) => row[1])))
  const [time, score, temp] = batch[cup]
  return (
    <Card style={grid}>
      <style>{`@media(prefers-reduced-motion:no-preference){.coffee-steam{animation:coffee-up 2.6s ease-in-out infinite alternate;transform-origin:center}.coffee-steam:nth-child(2){animation-delay:-1s}@keyframes coffee-up{to{transform:translateY(-5px);opacity:.25}}}`}</style>
      <div style={row}>
        <Coffee size={18} color="#9d5429" />
        <strong style={{ marginRight: 'auto' }}>手冲盲测</strong>
        <Segmented aria-label="选择咖啡豆" options={Object.keys(beans)} value={bean} onChange={choose} />
      </div>
      <div
        style={{
          ...row,
          background: 'linear-gradient(110deg,#fff4df,#f7e6d5)',
          padding: '14px 18px',
          borderRadius: 13,
          color: '#572e20',
          gap: 16,
        }}
      >
        <svg width="72" height="66" viewBox="0 0 90 80" aria-hidden>
          <g stroke="#a5603d" fill="none" strokeWidth="2.6" strokeLinecap="round">
            {[26, 39, 52].map((x) => (
              <path className="coffee-steam" key={x} d={'M' + x + ' 21q6 -5 0 -9t0 -8'} />
            ))}
          </g>
          <ellipse cx="44" cy="69" rx="39" ry="7" fill="#d6aa85" />
          <path d="M64 36Q92 28 79 49Q71 57 60 55" stroke="#b27651" strokeWidth="6" fill="none" />
          <path d="M10 32Q10 69 40 69T70 32" fill="#fffdf5" />
          <path d="M10 32Q10 69 40 69Q18 55 24 32" fill="#edc49e" />
          <ellipse cx="40" cy="32" rx="30" ry="8" fill="#fffbf7" />
          <ellipse cx="40" cy="33" rx="26" ry="5.5" fill="#68311c" />
          <path d="M21 33q6 -4 24 -3" fill="none" stroke="#cf9056" strokeLinecap="round" strokeWidth="2.5" />
        </svg>
        <div style={{ marginRight: 'auto' }}>
          <strong>
            {data[cup].label} · {bean}
          </strong>
          <div style={{ fontSize: 13, marginTop: 7 }}>
            {temp} °C　{time} 秒　{cup === best ? '本轮最佳' : score >= 87 ? '风味清晰' : '仍可调节'}
          </div>
        </div>
        <Statistic value={score} valueStyle={{ fontSize: 27, color: '#783f26' }} suffix="分" duration={380} />
      </div>
      <ScatterChart
        data={data}
        radius={7}
        xLabel="萃取"
        xUnit="秒"
        yLabel="评分"
        unit="分"
        trend={trend}
        aria-label="萃取时长与评分"
        selected={cup}
        onSelect={pick}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Button variant="secondary" aria-pressed={trend} onClick={() => fit((v) => !v)}>
          <TrendingUp size={15} />
          {trend ? '隐藏' : '显示'}趋势线
        </Button>
        <Button variant="secondary" onClick={() => pick(best)}>
          <Trophy size={15} />
          最高分
        </Button>
      </div>
      <span style={quiet}>每杯使用 15 克咖啡粉与 240 克水。选择任意样杯查看水温和萃取时间。</span>
    </Card>
  )
}
