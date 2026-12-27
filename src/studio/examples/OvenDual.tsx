import { useState } from 'react'
import { Flame } from 'lucide-react'
import { Card, DualAxisChart, Button, Slider, Statistic } from '../../lib/Primitives.tsx'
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

const base = [23, 68, 112, 148, 177, 199, 204, 201, 202, 200, 198, 186, 160]
const labels = base.map((_, i) => i * 2 + ' 分')

export default function OvenDual() {
  const [heat, tune] = useState(90)
  const [time, seek] = useState(6)
  const temp = base.map((v) => Math.round(23 + ((v - 23) * heat) / 90))
  const rate = temp.map((t, i) => (i === 0 ? null : (t - temp[i - 1]) / 2))
  const change = rate[time]
  const hot = temp[time] > 180
  const peak = temp.indexOf(Math.max(...temp))
  return (
    <Card style={grid}>
      <div style={row}>
        <Flame size={19} color="#cf6434" aria-hidden />
        <strong style={{ marginRight: 'auto' }}>面包烘焙实验</strong>
        <Button variant="secondary" onClick={() => seek(peak)}>
          定位最高温
        </Button>
      </div>
      <div style={panel}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flex: '4 1 260px' }}>
          <svg
            width="96"
            height="74"
            viewBox="0 0 96 74"
            aria-hidden
            style={{ maxWidth: '31%', height: 'auto' }}
          >
            <style>
              {
                '@media(prefers-reduced-motion:no-preference){.oven-heat-21{transition:fill .38s ease,transform .46s cubic-bezier(.22,.8,.22,1)}.oven-steam-21{animation:oven-steam-21 1.8s ease-in-out infinite alternate}@keyframes oven-steam-21{to{transform:translateY(-4px);opacity:.2}}}'
              }
            </style>
            <rect x="1" y="1" width="94" height="72" rx="10" fill="#493941" />
            <rect
              x="6"
              y="16"
              width="84"
              height="51"
              rx="6"
              className="oven-heat-21"
              fill={'hsl(17,66%,' + (18 + temp[time] / 7) + '%)'}
            />
            {[15, 25, 35].map((x) => (
              <circle key={x} cx={x} cy="9" r="3" fill="#efd5bc" />
            ))}
            <rect x="64" y="7" width="19" height="4" rx="2" fill={hot ? '#ffd382' : '#ffece2'} />
            <g
              className="oven-heat-21"
              style={{ transformOrigin: '48px 57px', transform: 'scaleY(' + (0.48 + time * 0.046) + ')' }}
            >
              <path
                d="M22 57C15 25 81 25 74 57Z"
                fill={time < 5 ? '#ffdfb3' : '#fbb668'}
                stroke="#c37538"
                strokeWidth="2"
              />
              <path
                d="M32 38L38 45M43 35L49 42M55 36L61 43"
                stroke="#ba6e35"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </g>
            <path d="M15 58H81" stroke="#ffeacf" strokeWidth="3" strokeLinecap="round" />
            {hot && (
              <path
                className="oven-steam-21"
                d="M39 31q-4 -3 0 -7M48 31q-4 -3 0 -7M57 31q-4 -3 0 -7"
                stroke="#ffeacf"
                strokeWidth="2"
                fill="none"
              />
            )}
          </svg>
          <div style={{ flex: 1 }}>
            <strong>
              {labels[time]}钟 · {change === null ? '初始' : change < 0 ? '降温' : change ? '升温' : '恒温'}
            </strong>
            <div style={{ ...quiet, textWrap: 'pretty' }}>峰值 {temp[peak]} ℃</div>
          </div>
        </div>
        <div style={{ ...row, justifyContent: 'space-between', flex: '1 1 150px' }}>
          <Statistic
            title="炉温"
            duration={360}
            value={temp[time]}
            suffix="℃"
            valueStyle={{ fontSize: 23, color: '#c45c2e' }}
          />
          <div>
            <span style={quiet}>每分钟温差</span>
            <div style={{ fontSize: 21, color: '#5671c9', fontWeight: 650 }}>
              {change === null ? '—' : (change > 0 ? '+' : '') + change + ' ℃'}
            </div>
          </div>
        </div>
      </div>
      <DualAxisChart
        aria-label="炉温和升温速率"
        labels={labels}
        selected={time}
        onSelect={seek}
        left={{ name: '炉温', values: temp, color: '#d76531' }}
        leftUnit=" ℃"
        leftType="line"
        right={{ name: '速率', values: rate, color: '#6981d3' }}
        rightUnit=" ℃/分"
        rightType="bar"
        smooth={false}
        formatRight={(v) => (v > 0 ? '+' : '') + v + ' ℃/分'}
      />
      <div style={row}>
        <strong>火力 {heat}%</strong>
        <div style={{ flex: '1 1 126px' }}>
          <Slider aria-label="模拟火力" min={65} max={110} step={5} value={heat} onChange={tune} />
        </div>
        <Button variant="secondary" onClick={() => seek((time + 1) % labels.length)}>
          {time === labels.length - 1 ? '回到起点' : '下个时刻'}
        </Button>
      </div>
      <span style={quiet}>每 2 分钟采样一次。初始时刻没有前值，速率留空。负柱表示炉温下降。</span>
    </Card>
  )
}
