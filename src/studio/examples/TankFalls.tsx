import { useState } from 'react'
import { Droplets } from 'lucide-react'
import {
  Card,
  Segmented,
  Slider,
  WaterfallChart,
  Statistic,
  type WaterfallStep,
} from '../../lib/Primitives.tsx'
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

export default function TankFalls() {
  const [weather, switchDay] = useState('小雨')
  const [usage, adjust] = useState(90)
  const [index, select] = useState(4)
  const rain = weather === '小雨' ? 75 : weather === '阵雨' ? 160 : 0
  const base = 210,
    end = base + rain - usage - 18
  const data: WaterfallStep[] = [
    { label: '清晨', kind: 'total' },
    { label: '降雨', value: rain },
    { label: '午间', kind: 'total' },
    { label: '蒸发', value: -18 },
    { label: '灌溉', value: -usage },
    { label: '傍晚', kind: 'total' },
  ]
  const at = data.slice(0, index + 1).reduce((s, d) => s + (d.value ?? 0), base)
  return (
    <Card style={grid}>
      <style>{`.rain-level{position:relative;border-radius:12px;background:#fff;overflow:hidden;border:2px solid #579acb;width:66px;height:68px}.rain-level div{position:absolute;inset:auto 0 0;background:linear-gradient(#42bed6,#187ad2)}.rain-level div:before{content:'';position:absolute;left:-20%;right:-20%;top:-4px;height:10px;border-radius:50%;background:#76dce7}@media(prefers-reduced-motion:no-preference){.rain-level div{transition:height .5s var(--yuani-ease-out)}.rain-level div:before{animation:yw-wave 2.3s infinite ease-in-out alternate}@keyframes yw-wave{from{rotate:6deg}to{rotate:-6deg}}}`}</style>
      <div style={row}>
        <Droplets size={19} color="#168cbc" />
        <strong style={{ marginRight: 'auto' }}>雨水花园</strong>
        <Segmented
          aria-label="天气"
          value={weather}
          options={['晴天', '小雨', '阵雨']}
          onChange={switchDay}
        />
      </div>
      <div style={{ ...panel, background: 'linear-gradient(120deg,#ebfafa,#e5f0ff)' }}>
        <div className="rain-level" aria-hidden>
          <div style={{ height: at / 4 + '%' }} />
        </div>
        <div style={{ marginRight: 'auto' }}>
          <span style={quiet}>{data[index].label}水量</span>
          <Statistic value={at} suffix="L" valueStyle={{ fontSize: 23, color: '#124f79' }} />
        </div>
        <div>
          <span style={quiet}>傍晚结余</span>
          <Statistic value={end} suffix="L" valueStyle={{ fontSize: 23, color: '#124f79' }} />
        </div>
      </div>
      <WaterfallChart
        aria-label="蓄水量增减"
        unit=" L"
        start={base}
        data={data}
        height={216}
        selected={index}
        onSelect={select}
      />
      <div style={{ ...row, justifyContent: 'space-between' }}>
        <strong>灌溉用量</strong>
        <span>{usage} L</span>
      </div>
      <Slider
        min={0}
        max={180}
        step={10}
        value={usage}
        aria-label="灌溉用量"
        onChange={(v) => {
          adjust(v)
          select(4)
        }}
      />
      <span style={quiet}>蓄水池容量 400 L。点选柱体查看对应的水位，午间和傍晚显示当时的总量。</span>
    </Card>
  )
}
