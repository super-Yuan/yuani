import { useState } from 'react'
import { Wheat } from 'lucide-react'
import { Card, Histogram, histogramBins, Slider, Segmented, Badge, Statistic } from '../../lib/Primitives.tsx'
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

const weights = [
  480, 483, 487, 488, 490, 491, 491, 492, 493, 493, 495, 495, 496, 496, 497, 497, 497, 498, 498, 498, 499,
  499, 500, 500, 500, 500, 501, 501, 501, 502, 502, 503, 503, 504, 504, 505, 505, 506, 507, 509, 511, 513,
  516, 520,
]
export default function BakeryBins() {
  const [groups, choose] = useState('8 组')
  const [tolerance, adjust] = useState(10)
  const [target, pick] = useState(500)
  const settings = { bins: parseInt(groups), min: 480, max: 520 }
  const marks = histogramBins(weights, settings)
  const index = marks.findIndex((b) => target >= b.low && target < b.high)
  const bin = marks[index]
  const passed = weights.filter((n) => Math.abs(n - 500) <= tolerance).length
  const rate = (passed / weights.length) * 100
  return (
    <Card style={stack}>
      <div style={row}>
        <Wheat size={18} color="var(--yuani-primary)" />
        <strong style={{ marginRight: 'auto' }}>面团称重抽检</strong>
        <Segmented
          aria-label="重量分箱"
          options={['4 组', '8 组', '10 组']}
          value={groups}
          onChange={choose}
        />
      </div>
      <div style={panel}>
        <Statistic
          title="合格率"
          value={rate}
          suffix="%"
          precision={1}
          duration={360}
          valueStyle={{ fontSize: 24 }}
        />
        <div style={{ display: 'grid', gap: 6 }}>
          <strong>
            {passed} / {weights.length} 个合格
          </strong>
          <Badge tone={rate >= 90 ? 'success' : 'warning'}>
            {rate >= 90 ? '达到目标' : '未达标'} · 目标 90%
          </Badge>
        </div>
      </div>
      <div style={{ ...stack, gap: 8 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>500 ± {tolerance} g</strong>
          <span style={quiet}>含上下限</span>
        </div>
        <Slider aria-label="允许偏差克数" value={tolerance} min={2} max={20} step={1} onChange={adjust} />
      </div>
      <Histogram
        aria-label="面团重量频数分布"
        data={weights}
        {...settings}
        selected={index}
        onSelect={(i) => pick((marks[i].low + marks[i].high) / 2)}
        unit=" g"
        showValues
        gap={1}
        color="#b57030"
      />
      <div style={row} aria-live="polite">
        <Badge>
          选中 [{bin.low}, {bin.high}
          {index === marks.length - 1 ? ']' : ')'} g
        </Badge>
        <span style={quiet}>
          {bin.count} 个 · 占本批 {bin.percent.toFixed(1)}%
        </span>
      </div>
      <span style={quiet}>
        选择柱体查看区间明细。合格率按每个面团的实测重量计算，调整分组不会改变合格率。
      </span>
    </Card>
  )
}
