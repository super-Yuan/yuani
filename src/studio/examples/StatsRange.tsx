import { useState } from 'react'
import { ChartNoAxesColumn } from 'lucide-react'
import { Badge, Button, Card, DatePicker } from '../../lib/Primitives.tsx'

const views = [
  48, 58, 46, 51, 40, 32, 30, 56, 73, 67, 71, 58, 38, 42, 57, 77, 82, 83, 66, 52, 53, 72, 89, 76, 90, 94, 62,
  60, 75, 86, 97,
]
const row = { display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 } as const
const date = (day: number) => '2026-07-' + String(day).padStart(2, '0')
export default function StatsRange() {
  const [dates, setDates] = useState<[string, string]>([date(18), date(31)])
  const start = Number(dates[0].slice(-2))
  const end = Number(dates[1].slice(-2))
  const total = views.slice(start - 1, end).reduce((sum, x) => sum + x, 0)
  return (
    <Card style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr)', gap: 16 }}>
      <div style={row}>
        <ChartNoAxesColumn color="var(--yuani-primary)" size={19} aria-hidden />
        <strong style={{ fontSize: 16, marginInlineEnd: 'auto' }}>访问分析</strong>
        <Badge>2026 年 7 月</Badge>
      </div>
      <DatePicker
        type="daterange"
        aria-label="统计日期"
        min={date(1)}
        max={date(31)}
        value={dates}
        onChange={(next) => {
          if (next) setDates(next)
        }}
        clearable={false}
      />
      <div style={row}>
        {[7, 14, 31].map((days) => {
          const selected = end === 31 && start === 32 - days
          return (
            <Button
              key={days}
              variant={selected ? 'primary' : 'secondary'}
              aria-pressed={selected}
              onClick={() => setDates([date(32 - days), date(31)])}
            >
              {days === 31 ? '整月' : '近 ' + days + ' 天'}
            </Button>
          )
        })}
      </div>
      <div style={{ ...row, alignItems: 'baseline' }} role="status">
        <strong style={{ fontSize: 24, fontVariantNumeric: 'tabular-nums' }}>
          {total.toLocaleString('zh-CN')}
        </strong>
        <span style={{ marginInlineEnd: 'auto' }}>次访问</span>
        <Badge tone="primary">
          {end - start + 1} 天 · 日均 {Math.round(total / (end - start + 1))} 次
        </Badge>
      </div>
      <div>
        <div
          role="img"
          aria-label={'7 月 ' + start + ' 日至 ' + end + ' 日的访问量高亮显示'}
          style={{ display: 'flex', gap: 3, alignItems: 'end', height: 92 }}
        >
          {views.map((v, i) => (
            <span
              key={i}
              className="yuani-stats-bar"
              style={{
                flex: 1,
                borderRadius: '4px 4px 1px 1px',
                height: v + '%',
                backgroundColor: i >= start - 1 && i < end ? 'var(--yuani-primary)' : 'var(--yuani-border)',
                transitionDelay: i * 5 + 'ms',
              }}
            />
          ))}
        </div>
        <div
          style={{
            ...row,
            justifyContent: 'space-between',
            fontSize: 12,
            color: 'var(--yuani-muted)',
            paddingTop: 6,
          }}
        >
          <span>7/01</span>
          <span>7/16</span>
          <span>7/31</span>
        </div>
      </div>
      <style>
        {
          '@media(prefers-reduced-motion:no-preference){.yuani-stats-bar{transition:background-color var(--yuani-duration-base) var(--yuani-ease-out)}}'
        }
      </style>
    </Card>
  )
}
