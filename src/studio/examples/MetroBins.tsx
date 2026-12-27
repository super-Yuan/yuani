import { useState } from 'react'
import { TramFront, ScanSearch } from 'lucide-react'
import { Card, Histogram, histogramBins, Segmented, Button, Statistic } from '../../lib/Primitives.tsx'
const stack = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13, lineHeight: 1.65 }
const panel = {
  ...row,
  justifyContent: 'space-between',
  background: 'var(--yuani-canvas)',
  padding: '14px 16px',
  borderRadius: 12,
}

const direct = [
  27, 28, 29, 30, 31, 31, 31, 32, 32, 32, 33, 34, 34, 35, 35, 35, 36, 37, 38, 39, 41, 44, 46, 49,
]
const transfer = [
  19, 21, 21, 22, 23, 23, 24, 24, 25, 26, 27, 28, 28, 29, 33, 34, 39, 42, 43, 43, 44, 46, 47, 52,
]
const modes = { 频数: 'count', 占比: 'percent', 密度: 'density' } as const
const settings = { min: 15, max: 55, bins: 8 }
export default function MetroBins() {
  const [route, choose] = useState('直达')
  const [metric, display] = useState('占比')
  const [index, pick] = useState(3)
  const mode = modes[metric as keyof typeof modes]
  const data = route === '直达' ? direct : transfer
  const groups = histogramBins(data, settings)
  const peak = groups.reduce((a, b, i) => (b.count > groups[a].count ? i : a), 0)
  const bin = groups[index]
  const average = data.reduce((a, b) => a + b, 0) / data.length
  const detail = mode === 'count' ? '次通勤' : mode === 'percent' ? '%' : ' / 分钟'
  return (
    <Card style={stack}>
      <div style={row}>
        <TramFront size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>通勤时间对比</strong>
        <Segmented aria-label="通勤路线" options={['直达', '换乘']} value={route} onChange={choose} />
      </div>
      <div style={panel}>
        <Statistic
          title="平均耗时"
          value={average}
          suffix=" 分钟"
          precision={1}
          duration={420}
          valueStyle={{ fontSize: 22 }}
        />
        <Statistic
          title={'[' + bin.low + ', ' + bin.high + (index === groups.length - 1 ? ']' : ')') + ' 分钟'}
          value={bin[mode]}
          suffix={detail}
          precision={mode === 'count' ? 0 : mode === 'percent' ? 1 : 4}
          duration={420}
          valueStyle={{ fontSize: 22 }}
        />
      </div>
      <Histogram
        aria-label="每日通勤分钟分布"
        data={data}
        {...settings}
        selected={index}
        onSelect={pick}
        unit=" 分钟"
        mode={mode}
        color={route === '直达' ? '#3474ce' : '#08947c'}
        showValues
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <Segmented aria-label="统计口径" options={Object.keys(modes)} value={metric} onChange={display} />
        <Button variant="secondary" disabled={index === peak} onClick={() => pick(peak)}>
          <ScanSearch size={15} />
          定位高频区间
        </Button>
      </div>
      <span style={quiet}>
        每条路线各采样 {data.length} 天，每组跨度 5 分钟。
        {mode === 'density'
          ? '概率密度乘以 5 即为这段时间的概率。'
          : '切换路线时保留选中区间，便于比较同一时段的通勤次数。'}
      </span>
    </Card>
  )
}
