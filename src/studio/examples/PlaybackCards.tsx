import { useState } from 'react'
import { Card, Radio, Slider, Statistic } from '../../lib/Primitives.tsx'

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
const options = [
  { value: '流畅 480p', rate: 5, description: '约 5 MB / 分钟，适合节省空间' },
  {
    value: '高清 720p',
    rate: 12,
    description: '约 12 MB / 分钟，适合手机观看',
  },
  {
    value: '超清 1080p',
    rate: 20,
    description: '约 20 MB / 分钟，适合大屏回放',
  },
]
export default function PlaybackCards() {
  const [quality, select] = useState(options[1].value)
  const [minutes, adjust] = useState(45)
  const rate = options.find((option) => option.value === quality)!.rate
  return (
    <Card style={panel}>
      <strong style={{ fontSize: 16 }}>课程离线缓存</strong>
      <Radio
        mode="card"
        columns={1}
        aria-label="离线清晰度"
        options={options}
        value={quality}
        onChange={select}
      />
      <div style={{ display: 'grid', gap: 8 }}>
        <div style={row}>
          <span>下载时长</span>
          <span>{minutes} 分钟</span>
        </div>
        <Slider
          aria-label="下载时长（分钟）"
          min={15}
          max={120}
          step={15}
          value={minutes}
          onChange={adjust}
        />
      </div>
      <div
        style={{
          padding: 14,
          borderRadius: 12,
          background: 'var(--yuani-canvas)',
        }}
      >
        <Statistic title="预计占用空间" value={minutes * rate} suffix="MB" duration={280} />
      </div>
    </Card>
  )
}
