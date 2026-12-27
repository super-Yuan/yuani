import { useState } from 'react'
import { Cloud, Wind, Sun } from 'lucide-react'
import { AreaChart, Card, Slider, Statistic } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }
const row = { display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }

const wind = [38, 34, 22, 19, 28, 31, 38, 37, 24, 34, 47, 61, 51]
const sunlight = [0, 6, 23, 40, 68, 78, 93, 87, 71, 49, 27, 10, 0]
const times = wind.map((_, i) => String(6 + i).padStart(2, '0') + ':00')
function WindFarm({ clouds, hour }: { clouds: number; hour: number }) {
  return (
    <svg aria-hidden width="170" viewBox="0 0 170 80" style={{ display: 'block', maxWidth: '100%' }}>
      <circle
        className="solar-noon"
        cx={20 + hour * 10}
        cy={17 + Math.pow(hour - 6, 2)}
        r="15"
        fill="#ffc657"
      />
      <g
        className="solar-clouds"
        style={{ transform: 'translateX(' + (20 + hour * 10 + (100 - clouds) * 0.9) + 'px)' }}
      >
        <path d="M-12 33a9 9 0 1 1 2-18a14 14 0 0 1 27 3a8 8 0 0 1 0 16Z" fill="#d4e4ed" />
        <path d="M-38 54a8 8 0 1 1 2-16a11 11 0 0 1 22 1a8 8 0 0 1 0 16Z" fill="#bed6e6" />
      </g>
      <path fill="#abdcca" d="M0 72Q40 54 97 61Q132 66 170 64V79H0Z" />
      {[40, 90, 123].map((x, i) => (
        <g
          key={i}
          transform={'translate(' + x + ' ' + (i === 0 ? 32 : 46) + ') scale(' + (i === 0 ? 1 : 0.72) + ')'}
        >
          <path fill="#396979" d="M-3 47L-1 0H1L3 47Z" />
          <g className="solar-turbine" style={{ animationDelay: -i * 0.4 + 's' }}>
            {[0, 120, 240].map((angle) => (
              <path
                key={angle}
                d="M0 -26Q5 -18 0 0Q-4 -14 0 -26"
                transform={'rotate(' + angle + ')'}
                fill="#176d67"
              />
            ))}
            <circle r="3" fill="#216b6a" />
          </g>
        </g>
      ))}
      <path fill="#278873" d="M0 76Q43 72 60 74Q118 65 170 72V80H0Z" />
    </svg>
  )
}
export default function GridArea() {
  const [clouds, set] = useState(25)
  const [hour, select] = useState(6)
  const solar = sunlight.map((n) => Math.round(n * (1 - (0.85 * clouds) / 100)))
  const total = wind[hour] + solar[hour]
  return (
    <Card style={grid}>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.solar-turbine{animation:yuani-wind 8s linear infinite}.solar-clouds,.solar-noon{transition:transform .55s var(--yuani-ease-out),cx .55s var(--yuani-ease-out),cy .55s var(--yuani-ease-out)}}@keyframes yuani-wind{to{transform:rotate(360deg)}}'
        }
      </style>
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Statistic
          title={times[hour] + ' 风光总出力'}
          value={total}
          duration={320}
          valueStyle={{ fontSize: 25 }}
          suffix="MW"
        />
        <WindFarm clouds={clouds} hour={hour} />
      </div>
      <div style={{ ...row, ...quiet }}>
        <Wind size={17} color="#178c74" />
        风电 {wind[hour]} MW
        <Sun size={17} color="#df941f" />
        光伏 {solar[hour]} MW
      </div>
      <AreaChart
        aria-label="风光发电曲线"
        labels={times}
        stacked
        selected={hour}
        onSelect={select}
        height={198}
        unit=" MW"
        legend={false}
        series={[
          { name: '风电', values: wind, color: '#178c74' },
          { name: '光伏', values: solar, color: '#e89c29' },
        ]}
      />
      <div style={{ ...grid, gap: 10 }}>
        <div style={row}>
          <Cloud size={16} />
          <strong style={{ marginRight: 'auto' }}>云层覆盖率</strong>
          <span style={quiet}>{clouds}%</span>
        </div>
        <Slider aria-label="云层覆盖率" min={0} max={100} step={5} value={clouds} onChange={set} />
      </div>
    </Card>
  )
}
