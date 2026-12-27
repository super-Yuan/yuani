import { useId, useState } from 'react'
import { ArrowUpRight, ChartNoAxesCombined, TrendingDown } from 'lucide-react'
import { Badge, Card, Tabs } from '../../lib/Primitives.tsx'

const series = [
  { label: '近 7 天', name: '7', points: [12, 21, 17, 29, 25, 32, 43], change: 16.8 },
  {
    label: '近 30 天',
    name: '30',
    points: [
      42, 37, 46, 61, 48, 39, 64, 72, 51, 68, 62, 76, 55, 49, 64, 56, 43, 61, 77, 64, 81, 83, 65, 72, 81, 79,
      91, 88, 84, 98,
    ],
    change: 21.4,
  },
  {
    label: '近 90 天',
    name: '90',
    points: [245, 314, 320, 220, 221, 288, 315, 298, 289, 202, 252, 228, 198, 237, 227, 201, 254, 198],
    change: -4.9,
  },
]

function Traffic({ period }: { period: (typeof series)[number] }) {
  const gradient = useId()
  const { points, change } = period
  const Icon = change > 0 ? ArrowUpRight : TrendingDown
  const max = Math.max(...points)
  const min = Math.min(...points)
  const line = points.map((point, i) => [
    (i * 400) / (points.length - 1),
    86 - (76 * (point - min)) / (max - min),
  ])
  const path = 'M' + line.map((pair) => pair.join(' ')).join(' L')
  return (
    <div style={{ display: 'grid', gap: 10 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, flexWrap: 'wrap' }}>
        <strong style={{ fontSize: 27, letterSpacing: '-.03em' }}>
          {points.reduce((a, b) => a + b, 0).toLocaleString('zh-CN')}
        </strong>
        <Badge tone={change > 0 ? 'success' : 'warning'}>
          <Icon size={14} />
          {change > 0 ? '增长' : '下降'} {Math.abs(change)}%
        </Badge>
      </div>
      <svg
        role="img"
        aria-label={period.label + '访问量趋势，最高 ' + max + '，最低 ' + min}
        viewBox="0 0 400 100"
        preserveAspectRatio="none"
        width="100%"
        height="100"
      >
        <defs>
          <linearGradient id={gradient} x2="0" y2="1">
            <stop stopColor="var(--yuani-primary)" stopOpacity=".22" />
            <stop offset="1" stopColor="var(--yuani-primary)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d="M0 14H400M0 51H400M0 88H400" stroke="var(--yuani-border)" strokeDasharray="4 4" />
        <path d={path + ' V100H0Z'} fill={'url(#' + gradient + ')'} />
        <path
          className="traffic-path"
          d={path}
          pathLength="1"
          stroke="var(--yuani-primary)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          fill="none"
          strokeLinejoin="round"
        />
      </svg>
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          color: 'var(--yuani-muted)',
          fontSize: 12,
        }}
      >
        <span>{period.name === '90' ? '每 5 天汇总' : '每日汇总'}</span>
        <span>对比前 {period.name} 天</span>
      </div>
    </div>
  )
}

export default function TrafficTabs() {
  const [range, setRange] = useState('7')
  return (
    <Card style={{ display: 'grid', gap: 16 }}>
      <style>{`@media (prefers-reduced-motion:no-preference) {
      .traffic-path { stroke-dasharray:1;animation:traffic-in .52s var(--yuani-ease-out) }
      @keyframes traffic-in{from{stroke-dashoffset:1}}
    }`}</style>
      <strong style={{ display: 'flex', gap: 8, alignItems: 'center', fontSize: 16 }}>
        <ChartNoAxesCombined size={19} color="var(--yuani-primary)" />
        知识库访问量
      </strong>
      <Tabs
        aria-label="访问量统计周期"
        variant="segmented"
        value={range}
        onChange={setRange}
        items={series.map((period) => ({
          value: period.name,
          label: period.label,
          panel: <Traffic period={period} />,
        }))}
      />
    </Card>
  )
}
