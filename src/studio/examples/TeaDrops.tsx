import { useState } from 'react'
import { CupSoda, RotateCcw } from 'lucide-react'
import { Card, LiquidFillChart, Slider, Button, Segmented } from '../../lib/Primitives.tsx'
const grid = { display: 'grid', gap: 16, minWidth: 0, gridTemplateColumns: 'minmax(0,1fr)' }
const row = { display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' } as const
const quiet = { color: 'var(--yuani-muted)', fontSize: 13 }
const panel = {
  ...row,
  padding: '14px 16px',
  borderRadius: 12,
  background: 'var(--yuani-canvas)',
  justifyContent: 'space-between',
}

const cups = { 小杯: 250, 中杯: 350, 大杯: 500 }
const teas = ['茉莉', '乌龙', '洛神']
const start = [160, 220, 85]
export default function TeaDrops() {
  const [cup, pour] = useState<keyof typeof cups>('中杯'),
    [volumes, adjust] = useState(start),
    [index, pick] = useState(1)
  const max = cups[cup],
    value = volumes[index]
  const data = teas.map((label, i) => ({
    label,
    color: ['#639341', '#bf7323', '#c23e65'][i],
    value: volumes[i],
  }))
  function refill(amount: number) {
    adjust(volumes.map((v, i) => (i === index ? amount : v)))
  }
  return (
    <Card style={grid}>
      <div style={row}>
        <CupSoda size={18} color="#b97832" />
        <strong style={{ marginRight: 'auto' }}>冷萃茶室</strong>
        <Segmented
          aria-label="杯型"
          value={cup}
          options={Object.keys(cups)}
          onChange={(v) => pour(v as keyof typeof cups)}
        />
      </div>
      <LiquidFillChart
        data={data}
        height={208}
        max={max}
        aria-label="茶饮装杯比例"
        shape="drop"
        unit=" ml"
        selected={index}
        onSelect={pick}
        waves={3}
      />
      <div style={{ ...panel, ...grid, gap: 13 }}>
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <strong>
            {teas[index]} · {value} ml
          </strong>
          <span style={quiet}>{value > max ? '超出 ' + (value - max) : '剩余 ' + (max - value)} ml</span>
        </div>
        <Slider aria-label="注入量" min={0} max={500} step={5} value={value} onChange={refill} />
        <div style={{ ...row, justifyContent: 'space-between' }}>
          <Button variant="secondary" onClick={() => adjust(start)}>
            <RotateCcw size={14} />
            重置
          </Button>
          <Button disabled={value === max} onClick={() => refill(max)}>
            装满至 {max} ml
          </Button>
        </div>
      </div>
      <span style={quiet}>选中水滴调整注入量。切换杯型时保留原始水量，超出部分单独标明。</span>
    </Card>
  )
}
