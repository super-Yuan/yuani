import { useState } from 'react'
import { BatteryCharging, Camera, CloudRain, Compass, Droplets, Soup } from 'lucide-react'
import { Badge, Card, Checkbox, Progress } from '../../lib/Primitives.tsx'

const panel = {
  display: 'grid',
  gridTemplateColumns: 'minmax(0, 1fr)',
  gap: 18,
  maxWidth: 540,
  width: '100%',
  margin: 'auto',
}
const row = {
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  flexWrap: 'wrap',
  gap: 10,
} as const
const kit = [
  {
    value: '饮用水',
    weight: 750,
    icon: <Droplets size={18} />,
    disabled: true,
  },
  { value: '雨衣', weight: 250, icon: <CloudRain size={18} /> },
  { value: '相机', weight: 680, icon: <Camera size={18} /> },
  { value: '指南针', weight: 80, icon: <Compass size={18} /> },
  { value: '餐食', weight: 350, icon: <Soup size={18} /> },
  { value: '移动电源', weight: 270, icon: <BatteryCharging size={18} /> },
]
const options = kit.map(({ weight, ...item }) => ({
  ...item,
  description: weight + ' g' + (item.disabled ? ' · 必带' : ''),
}))
const limit = 2000
export default function TrailKitCards() {
  const [items, pack] = useState(['饮用水', '雨衣', '指南针', '餐食'])
  const weight = kit.reduce((sum, item) => sum + (items.includes(item.value) ? item.weight : 0), 0)
  const left = limit - weight
  return (
    <Card style={panel}>
      <div style={row}>
        <strong style={{ fontSize: 16 }}>山径轻装清单</strong>
        <Badge tone={left < 0 ? 'warning' : 'success'} role="status">
          {left < 0 ? '超出 ' : '还可装 '}
          {Math.abs(left)} g
        </Badge>
      </div>
      <Checkbox
        mode="card"
        columns={3}
        aria-label="徒步装备"
        options={options}
        value={items}
        onChange={pack}
      />
      <div style={{ display: 'grid', gap: 10 }}>
        <div style={row}>
          <span>共 {items.length} 件</span>
          <strong>
            {weight} / {limit} g
          </strong>
        </div>
        <Progress
          value={weight}
          max={limit}
          aria-label="行囊重量"
          aria-valuetext={weight + ' 克'}
          showLabel={false}
          tone={left < 0 ? 'warning' : 'primary'}
        />
      </div>
    </Card>
  )
}
